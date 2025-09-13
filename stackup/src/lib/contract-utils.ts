import {
  STACKS_MAINNET,
  STACKS_TESTNET,
} from '@stacks/network';

// Contract information service (frontend-friendly)
export class ContractInfoService {
  private network: any;

  constructor() {
    this.network = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet'
      ? STACKS_MAINNET
      : STACKS_TESTNET;
  }

  // Get contract information
  async getContractInfo(contractAddress: string, contractName: string) {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet'
        ? 'https://api.hiro.so'
        : 'https://api.testnet.hiro.so';

      const response = await fetch(`${apiUrl}/v2/contracts/${contractAddress}/${contractName}`);
      const contractInfo = await response.json();

      return contractInfo;
    } catch (error) {
      console.error('Error fetching contract info:', error);
      throw error;
    }
  }

  // Check if contract is deployed
  async isContractDeployed(contractAddress: string, contractName: string): Promise<boolean> {
    try {
      const info = await this.getContractInfo(contractAddress, contractName);
      return !!info.contract_id;
    } catch (error) {
      return false;
    }
  }

  // Get contract ABI (interface)
  async getContractABI(contractAddress: string, contractName: string) {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet'
        ? 'https://api.hiro.so'
        : 'https://api.testnet.hiro.so';

      const response = await fetch(`${apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/get-contract-balance`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching contract ABI:', error);
      throw error;
    }
  }
}

// Contract configuration management
export class ContractConfigService {
  private configs: Map<string, any> = new Map();

  // Load contract configurations
  loadConfigurations() {
    const contracts = {
      bountyEscrow: {
        address: process.env.NEXT_PUBLIC_BOUNTY_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.stackup-bounty-escrow',
        name: 'stackup-bounty-escrow',
        functions: {
          'create-bounty': {
            args: ['title', 'description', 'reward-amount'],
            isPublic: true,
            isReadOnly: false,
          },
          'award-bounty': {
            args: ['bounty-id', 'recipient'],
            isPublic: true,
            isReadOnly: false,
          },
          'cancel-bounty': {
            args: ['bounty-id'],
            isPublic: true,
            isReadOnly: false,
          },
          'get-bounty': {
            args: ['bounty-id'],
            isPublic: false,
            isReadOnly: true,
          },
          'get-bounty-funds': {
            args: ['bounty-id'],
            isPublic: false,
            isReadOnly: true,
          },
          'get-bounty-counter': {
            args: [],
            isPublic: false,
            isReadOnly: true,
          },
          'get-contract-balance': {
            args: [],
            isPublic: false,
            isReadOnly: true,
          },
        },
      },
      simpleBounty: {
        address: process.env.NEXT_PUBLIC_SIMPLE_BOUNTY_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.simple-bounty',
        name: 'simple-bounty',
        functions: {
          'create-bounty': {
            args: ['title', 'description', 'amount'],
            isPublic: true,
            isReadOnly: false,
          },
          'award-bounty': {
            args: ['bounty-id', 'recipient'],
            isPublic: true,
            isReadOnly: false,
          },
          'get-bounty': {
            args: ['bounty-id'],
            isPublic: false,
            isReadOnly: true,
          },
          'get-bounty-counter': {
            args: [],
            isPublic: false,
            isReadOnly: true,
          },
        },
      },
    };

    this.configs.set('bountyEscrow', contracts.bountyEscrow);
    this.configs.set('simpleBounty', contracts.simpleBounty);
  }

  // Get contract configuration
  getContractConfig(contractType: string) {
    if (!this.configs.has(contractType)) {
      this.loadConfigurations();
    }
    return this.configs.get(contractType);
  }

  // Get function configuration
  getFunctionConfig(contractType: string, functionName: string) {
    const config = this.getContractConfig(contractType);
    return config?.functions?.[functionName];
  }

  // Validate function arguments
  validateFunctionArgs(contractType: string, functionName: string, args: any[]): boolean {
    const functionConfig = this.getFunctionConfig(contractType, functionName);
    if (!functionConfig) return false;

    return args.length === functionConfig.args.length;
  }

  // Get all available contracts
  getAvailableContracts(): string[] {
    if (!this.configs.size) {
      this.loadConfigurations();
    }
    return Array.from(this.configs.keys());
  }
}

// Contract event monitoring
export class ContractEventService {
  private eventListeners: Map<string, Function[]> = new Map();

  // Subscribe to contract events
  subscribe(contractAddress: string, eventName: string, callback: Function) {
    const key = `${contractAddress}:${eventName}`;
    if (!this.eventListeners.has(key)) {
      this.eventListeners.set(key, []);
    }
    this.eventListeners.get(key)?.push(callback);
  }

  // Unsubscribe from contract events
  unsubscribe(contractAddress: string, eventName: string, callback: Function) {
    const key = `${contractAddress}:${eventName}`;
    const listeners = this.eventListeners.get(key);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // Emit contract events
  async emit(contractAddress: string, eventName: string, data: any) {
    const key = `${contractAddress}:${eventName}`;
    const listeners = this.eventListeners.get(key);

    if (listeners) {
      for (const callback of listeners) {
        try {
          await callback(data);
        } catch (error) {
          console.error('Error in event callback:', error);
        }
      }
    }
  }

  // Monitor contract transactions
  async monitorTransactions(txId: string) {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet'
        ? 'https://api.hiro.so'
        : 'https://api.testnet.hiro.so';

      const response = await fetch(`${apiUrl}/extended/v1/tx/${txId}`);
      const txInfo = await response.json();

      if (txInfo.tx_status === 'success') {
        // Emit success event
        await this.emit(txInfo.sender_address, 'TransactionSuccess', txInfo);
      } else if (txInfo.tx_status === 'abort_by_response') {
        // Emit error event
        await this.emit(txInfo.sender_address, 'TransactionError', txInfo);
      }

      return txInfo;
    } catch (error) {
      console.error('Error monitoring transaction:', error);
      throw error;
    }
  }
}

// Export singleton instances
export const contractInfoService = new ContractInfoService();
export const contractConfigService = new ContractConfigService();
export const contractEventService = new ContractEventService();