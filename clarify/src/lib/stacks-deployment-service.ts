import {
  makeContractDeploy,
  makeContractCall,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  createStacksPrivateKey,
  getAddressFromPrivateKey,
  TransactionVersion,
  estimateContractDeploy,
  getNonce,
  validateStacksAddress,
  cvToJSON,
  standardPrincipalCV,
  uintCV,
  stringAsciiCV,
  bufferCV,
  listCV,
  tupleCV,
  responseOkCV,
  responseErrorCV,
} from '@stacks/transactions';
import {
  StacksTestnet,
  StacksMainnet,
  StacksNetwork,
} from '@stacks/network';
import { StacksApiSocketClient } from '@stacks/blockchain-api-client';
import axios from 'axios';

export type NetworkType = 'testnet' | 'mainnet' | 'devnet';
export type DeploymentStatus = 'pending' | 'confirmed' | 'failed' | 'cancelled';

export interface DeploymentConfig {
  network: NetworkType;
  contractName: string;
  contractCode: string;
  senderKey?: string;
  senderAddress?: string;
  fee?: number;
  nonce?: number;
  postConditions?: any[];
  anchorMode?: AnchorMode;
  sponsored?: boolean;
  clarityVersion?: number;
}

export interface DeploymentResult {
  success: boolean;
  txId?: string;
  contractId?: string;
  deploymentStatus: DeploymentStatus;
  error?: string;
  estimatedFee?: number;
  actualFee?: number;
  blockHeight?: number;
  timestamp?: Date;
  explorerUrl?: string;
}

export interface ContractInfo {
  contractId: string;
  contractName: string;
  address: string;
  source: string;
  abi: any;
  functions: ContractFunction[];
  variables: ContractVariable[];
  maps: ContractMap[];
  blockHeight: number;
  burnBlockHeight: number;
  clarity_version: number;
}

export interface ContractFunction {
  name: string;
  access: 'public' | 'read_only' | 'private';
  args: Array<{
    name: string;
    type: string;
  }>;
  outputs: {
    type: string;
  };
}

export interface ContractVariable {
  name: string;
  type: string;
  access: 'variable' | 'constant';
}

export interface ContractMap {
  name: string;
  key: string;
  value: string;
}

export interface TransactionStatus {
  txId: string;
  status: 'pending' | 'success' | 'abort_by_response' | 'abort_by_post_condition';
  result?: any;
  blockHeight?: number;
  blockHash?: string;
  blockTime?: number;
  fee: number;
  events: any[];
  error?: string;
}

export interface FeeEstimate {
  estimated: number;
  estimatedInStx: number;
  low: number;
  medium: number;
  high: number;
  factors: {
    contractSize: number;
    complexity: number;
    networkCongestion: number;
  };
}

class StacksDeploymentService {
  private networks: Record<NetworkType, StacksNetwork>;
  private apiClients: Record<NetworkType, string>;
  private socketClients: Record<NetworkType, StacksApiSocketClient> = {} as any;

  constructor() {
    this.networks = {
      testnet: new StacksTestnet(),
      mainnet: new StacksMainnet(),
      devnet: new StacksTestnet({ url: 'http://localhost:3999' }),
    };

    this.apiClients = {
      testnet: 'https://api.testnet.hiro.so',
      mainnet: 'https://api.hiro.so',
      devnet: 'http://localhost:3999',
    };

    // Initialize socket clients for real-time updates
    this.initializeSocketClients();
  }

  private initializeSocketClients() {
    Object.entries(this.apiClients).forEach(([network, url]) => {
      try {
        this.socketClients[network as NetworkType] = new StacksApiSocketClient({
          url: url.replace('http', 'ws'),
        });
      } catch (error) {
        console.warn(`Failed to initialize socket client for ${network}:`, error);
      }
    });
  }

  // Validate contract name according to Clarity rules
  validateContractName(contractName: string): boolean {
    // Contract names must be 1-128 characters, alphanumeric plus hyphens, start with letter
    const nameRegex = /^[a-zA-Z][a-zA-Z0-9-]*$/;
    return nameRegex.test(contractName) && contractName.length <= 128;
  }

  // Validate Clarity contract code syntax
  async validateContractCode(contractCode: string): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Basic syntax validation
    if (!contractCode.trim()) {
      errors.push('Contract code is empty');
      return { valid: false, errors };
    }

    // Check for balanced parentheses
    let parenCount = 0;
    for (const char of contractCode) {
      if (char === '(') parenCount++;
      if (char === ')') parenCount--;
      if (parenCount < 0) {
        errors.push('Unmatched closing parenthesis');
        break;
      }
    }
    if (parenCount > 0) {
      errors.push('Unmatched opening parenthesis');
    }

    // Check for required contract structure
    if (!contractCode.includes('define-')) {
      errors.push('Contract must contain at least one define statement');
    }

    // Validate function definitions
    const defineMatches = contractCode.match(/\(define-(public|read-only|private)\s/g);
    if (defineMatches) {
      for (const match of defineMatches) {
        // Additional validation could go here
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // Estimate deployment fee
  async estimateDeploymentFee(
    contractCode: string, 
    network: NetworkType = 'testnet',
    senderAddress?: string
  ): Promise<FeeEstimate> {
    try {
      const stacksNetwork = this.networks[network];
      
      // Calculate base fee factors
      const contractSize = new TextEncoder().encode(contractCode).length;
      const complexity = this.calculateContractComplexity(contractCode);
      
      // Get network congestion factor
      const congestion = await this.getNetworkCongestion(network);
      
      // Base fee calculation (simplified)
      const baseFee = Math.max(1000, contractSize * 10 + complexity * 1000);
      const congestionMultiplier = 1 + (congestion / 100);
      
      const estimated = Math.floor(baseFee * congestionMultiplier);
      
      return {
        estimated,
        estimatedInStx: estimated / 1000000,
        low: Math.floor(estimated * 0.8),
        medium: estimated,
        high: Math.floor(estimated * 1.5),
        factors: {
          contractSize,
          complexity,
          networkCongestion: congestion,
        },
      };
    } catch (error) {
      console.error('Error estimating deployment fee:', error);
      // Return conservative estimate
      return {
        estimated: 50000,
        estimatedInStx: 0.05,
        low: 40000,
        medium: 50000,
        high: 75000,
        factors: {
          contractSize: contractCode.length,
          complexity: 1,
          networkCongestion: 0,
        },
      };
    }
  }

  // Calculate contract complexity score
  private calculateContractComplexity(contractCode: string): number {
    let complexity = 0;
    
    // Count function definitions
    const functions = contractCode.match(/\(define-(public|read-only|private)/g) || [];
    complexity += functions.length * 10;
    
    // Count maps and variables
    const maps = contractCode.match(/\(define-map/g) || [];
    const vars = contractCode.match(/\(define-data-var/g) || [];
    complexity += (maps.length + vars.length) * 5;
    
    // Count complex operations
    const complexOps = contractCode.match(/\(fold|map|filter|contract-call\?|ft-transfer\?|nft-transfer\?)/g) || [];
    complexity += complexOps.length * 15;
    
    return complexity;
  }

  // Get network congestion level (0-100)
  private async getNetworkCongestion(network: NetworkType): Promise<number> {
    try {
      const apiUrl = this.apiClients[network];
      const response = await axios.get(`${apiUrl}/v2/info`, { timeout: 5000 });
      
      // Simplified congestion calculation based on pending transactions
      const pendingTxs = response.data?.peer_version || 0;
      return Math.min(100, Math.max(0, pendingTxs / 100));
    } catch (error) {
      console.warn('Could not fetch network congestion:', error);
      return 10; // Default low congestion
    }
  }

  // Deploy contract to Stacks blockchain
  async deployContract(config: DeploymentConfig): Promise<DeploymentResult> {
    try {
      // Validate inputs
      if (!this.validateContractName(config.contractName)) {
        return {
          success: false,
          deploymentStatus: 'failed',
          error: 'Invalid contract name. Must be alphanumeric with hyphens, starting with a letter.',
        };
      }

      const validation = await this.validateContractCode(config.contractCode);
      if (!validation.valid) {
        return {
          success: false,
          deploymentStatus: 'failed',
          error: `Contract validation failed: ${validation.errors.join(', ')}`,
        };
      }

      const network = this.networks[config.network];
      const apiUrl = this.apiClients[config.network];

      // Handle sender key/address
      let senderAddress: string;
      let senderKey: string;

      if (config.senderKey) {
        senderKey = config.senderKey;
        const privateKey = createStacksPrivateKey(senderKey);
        senderAddress = getAddressFromPrivateKey(
          privateKey.data,
          config.network === 'mainnet' ? TransactionVersion.Mainnet : TransactionVersion.Testnet
        );
      } else if (config.senderAddress) {
        senderAddress = config.senderAddress;
        // For wallet-based deployment, we'll need the wallet to sign
        throw new Error('Wallet-based deployment requires integration with Stacks Connect');
      } else {
        throw new Error('Either senderKey or senderAddress must be provided');
      }

      // Get current nonce
      const nonce = config.nonce ?? await this.getNonce(senderAddress, config.network);
      
      // Estimate fee if not provided
      const feeEstimate = await this.estimateDeploymentFee(config.contractCode, config.network, senderAddress);
      const fee = config.fee ?? feeEstimate.estimated;

      // Create deployment transaction
      const deployTxOptions = {
        contractName: config.contractName,
        codeBody: config.contractCode,
        senderKey,
        network,
        anchorMode: config.anchorMode ?? AnchorMode.Any,
        fee,
        nonce,
        postConditionMode: PostConditionMode.Allow,
        postConditions: config.postConditions ?? [],
        clarityVersion: config.clarityVersion,
      };

      const transaction = await makeContractDeploy(deployTxOptions);

      // Broadcast transaction
      const broadcastResponse = await broadcastTransaction(transaction, network);
      
      if (broadcastResponse.error) {
        return {
          success: false,
          deploymentStatus: 'failed',
          error: `Broadcast failed: ${broadcastResponse.error}`,
          estimatedFee: fee,
        };
      }

      const txId = broadcastResponse.txid;
      const contractId = `${senderAddress}.${config.contractName}`;
      const explorerUrl = this.getExplorerUrl(txId, config.network);

      // Start monitoring transaction status
      this.monitorTransaction(txId, config.network);

      return {
        success: true,
        txId,
        contractId,
        deploymentStatus: 'pending',
        estimatedFee: fee,
        timestamp: new Date(),
        explorerUrl,
      };

    } catch (error) {
      console.error('Deployment error:', error);
      return {
        success: false,
        deploymentStatus: 'failed',
        error: error instanceof Error ? error.message : 'Unknown deployment error',
      };
    }
  }

  // Get current nonce for address
  async getNonce(address: string, network: NetworkType): Promise<number> {
    try {
      const apiUrl = this.apiClients[network];
      const response = await axios.get(`${apiUrl}/v2/accounts/${address}?proof=0`);
      return response.data.nonce;
    } catch (error) {
      console.warn('Error fetching nonce, using 0:', error);
      return 0;
    }
  }

  // Monitor transaction status
  private async monitorTransaction(txId: string, network: NetworkType) {
    const socketClient = this.socketClients[network];
    if (!socketClient) return;

    try {
      // Subscribe to transaction updates
      await socketClient.subscribeTransaction(txId, (event) => {
        console.log('Transaction update:', event);
        // Emit event for UI to handle
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('stacks-tx-update', {
            detail: { txId, event }
          }));
        }
      });
    } catch (error) {
      console.warn('Failed to subscribe to transaction updates:', error);
    }
  }

  // Get transaction status
  async getTransactionStatus(txId: string, network: NetworkType): Promise<TransactionStatus | null> {
    try {
      const apiUrl = this.apiClients[network];
      const response = await axios.get(`${apiUrl}/extended/v1/tx/${txId}`);
      const tx = response.data;

      return {
        txId,
        status: tx.tx_status,
        result: tx.tx_result,
        blockHeight: tx.block_height,
        blockHash: tx.block_hash,
        blockTime: tx.burn_block_time,
        fee: parseInt(tx.fee_rate),
        events: tx.events || [],
        error: tx.tx_status === 'abort_by_response' ? tx.tx_result?.repr : undefined,
      };
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      return null;
    }
  }

  // Get contract information
  async getContractInfo(contractId: string, network: NetworkType): Promise<ContractInfo | null> {
    try {
      const apiUrl = this.apiClients[network];
      
      // Get contract source and ABI
      const [sourceResponse, interfaceResponse] = await Promise.all([
        axios.get(`${apiUrl}/v2/contracts/source/${contractId}`),
        axios.get(`${apiUrl}/v2/contracts/interface/${contractId}`)
      ]);

      const source = sourceResponse.data.source;
      const abi = interfaceResponse.data;

      // Parse contract details
      const functions = this.parseContractFunctions(abi.functions || []);
      const variables = this.parseContractVariables(abi.variables || []);
      const maps = this.parseContractMaps(abi.maps || []);

      const [address, contractName] = contractId.split('.');

      return {
        contractId,
        contractName,
        address,
        source,
        abi,
        functions,
        variables,
        maps,
        blockHeight: sourceResponse.data.block_height || 0,
        burnBlockHeight: sourceResponse.data.burn_block_height || 0,
        clarity_version: abi.clarity_version || 1,
      };
    } catch (error) {
      console.error('Error fetching contract info:', error);
      return null;
    }
  }

  // Parse contract functions from ABI
  private parseContractFunctions(functions: any[]): ContractFunction[] {
    return functions.map(func => ({
      name: func.name,
      access: func.access,
      args: func.args?.map((arg: any) => ({
        name: arg.name,
        type: arg.type,
      })) || [],
      outputs: {
        type: func.outputs?.type || 'response',
      },
    }));
  }

  // Parse contract variables from ABI
  private parseContractVariables(variables: any[]): ContractVariable[] {
    return variables.map(variable => ({
      name: variable.name,
      type: variable.type,
      access: variable.access,
    }));
  }

  // Parse contract maps from ABI
  private parseContractMaps(maps: any[]): ContractMap[] {
    return maps.map(map => ({
      name: map.name,
      key: map.key,
      value: map.value,
    }));
  }

  // Get explorer URL for transaction or contract
  getExplorerUrl(txIdOrContractId: string, network: NetworkType): string {
    const baseUrls = {
      testnet: 'https://explorer.hiro.so',
      mainnet: 'https://explorer.hiro.so',
      devnet: 'http://localhost:8000', // Local explorer
    };

    const baseUrl = baseUrls[network];
    const networkParam = network === 'mainnet' ? '' : `?chain=${network}`;
    
    // Detect if it's a transaction ID or contract ID
    if (txIdOrContractId.includes('.')) {
      // Contract ID
      return `${baseUrl}/txid/${txIdOrContractId}${networkParam}`;
    } else {
      // Transaction ID
      return `${baseUrl}/txid/${txIdOrContractId}${networkParam}`;
    }
  }

  // Call contract function (read-only)
  async callReadOnlyFunction(
    contractId: string,
    functionName: string,
    args: any[],
    senderAddress: string,
    network: NetworkType
  ): Promise<any> {
    try {
      const apiUrl = this.apiClients[network];
      const [contractAddress, contractName] = contractId.split('.');

      const response = await axios.post(`${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/${functionName}`, {
        sender: senderAddress,
        arguments: args.map(arg => cvToJSON(arg)),
      });

      return response.data;
    } catch (error) {
      console.error('Error calling read-only function:', error);
      throw error;
    }
  }

  // Generate contract call transaction
  async generateContractCall(
    contractId: string,
    functionName: string,
    args: any[],
    senderKey: string,
    network: NetworkType,
    options?: {
      fee?: number;
      nonce?: number;
      postConditions?: any[];
    }
  ): Promise<{ transaction: any; txId: string }> {
    const [contractAddress, contractName] = contractId.split('.');
    const stacksNetwork = this.networks[network];
    
    const privateKey = createStacksPrivateKey(senderKey);
    const senderAddress = getAddressFromPrivateKey(
      privateKey.data,
      network === 'mainnet' ? TransactionVersion.Mainnet : TransactionVersion.Testnet
    );

    const nonce = options?.nonce ?? await this.getNonce(senderAddress, network);
    const fee = options?.fee ?? 1000;

    const txOptions = {
      contractAddress,
      contractName,
      functionName,
      functionArgs: args,
      senderKey,
      network: stacksNetwork,
      anchorMode: AnchorMode.Any,
      fee,
      nonce,
      postConditionMode: PostConditionMode.Allow,
      postConditions: options?.postConditions ?? [],
    };

    const transaction = await makeContractCall(txOptions);
    return { transaction, txId: transaction.txid() };
  }

  // Broadcast contract call
  async broadcastContractCall(
    contractId: string,
    functionName: string,
    args: any[],
    senderKey: string,
    network: NetworkType,
    options?: {
      fee?: number;
      nonce?: number;
      postConditions?: any[];
    }
  ): Promise<{ success: boolean; txId?: string; error?: string }> {
    try {
      const { transaction } = await this.generateContractCall(
        contractId,
        functionName,
        args,
        senderKey,
        network,
        options
      );

      const broadcastResponse = await broadcastTransaction(transaction, this.networks[network]);
      
      if (broadcastResponse.error) {
        return {
          success: false,
          error: broadcastResponse.error,
        };
      }

      return {
        success: true,
        txId: broadcastResponse.txid,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get account balance and STX info
  async getAccountInfo(address: string, network: NetworkType): Promise<any> {
    try {
      const apiUrl = this.apiClients[network];
      const response = await axios.get(`${apiUrl}/v2/accounts/${address}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching account info:', error);
      return null;
    }
  }

  // Batch deploy multiple contracts
  async batchDeploy(
    contracts: Array<{
      name: string;
      code: string;
    }>,
    config: Omit<DeploymentConfig, 'contractName' | 'contractCode'>
  ): Promise<DeploymentResult[]> {
    const results: DeploymentResult[] = [];
    
    for (const contract of contracts) {
      const deployConfig: DeploymentConfig = {
        ...config,
        contractName: contract.name,
        contractCode: contract.code,
      };
      
      const result = await this.deployContract(deployConfig);
      results.push(result);
      
      // Wait a bit between deployments to avoid nonce issues
      if (result.success) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }

  // Get network status
  async getNetworkStatus(network: NetworkType): Promise<any> {
    try {
      const apiUrl = this.apiClients[network];
      const response = await axios.get(`${apiUrl}/v2/info`);
      return response.data;
    } catch (error) {
      console.error('Error fetching network status:', error);
      return null;
    }
  }
}

// Export singleton instance
export const stacksDeployment = new StacksDeploymentService();

// Export types and classes
export default stacksDeployment;
