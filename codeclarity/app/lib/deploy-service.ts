import {
  makeContractDeploy,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  standardPrincipalCV,
  ContractDeployOptions,
} from '@stacks/transactions';
import { StacksNetwork } from '@stacks/network';

export interface DeploymentOptions {
  contractName: string;
  contractCode: string;
  network: 'testnet' | 'mainnet';
  senderKey: string;
  fee?: number;
  nonce?: number;
}

export interface DeploymentResult {
  success: boolean;
  txId?: string;
  contractAddress?: string;
  error?: string;
}

export async function deployContract(options: DeploymentOptions): Promise<DeploymentResult> {
  try {
    const network = new StacksNetwork({ 
      url: options.network === 'mainnet' 
        ? 'https://api.mainnet.hiro.so'
        : 'https://api.testnet.hiro.so'
    });

    const txOptions: ContractDeployOptions = {
      contractName: options.contractName,
      codeBody: options.contractCode,
      senderKey: options.senderKey,
      network,
      anchorMode: AnchorMode.Any,
      postConditionMode: PostConditionMode.Allow,
      fee: options.fee,
      nonce: options.nonce,
    };

    const transaction = await makeContractDeploy(txOptions);
    const broadcastResponse = await broadcastTransaction(transaction, network);
    
    if (broadcastResponse.error) {
      return {
        success: false,
        error: broadcastResponse.reason || 'Failed to broadcast transaction',
      };
    }

    return {
      success: true,
      txId: broadcastResponse.txid,
      contractAddress: `${transaction.auth.spendingCondition.signer}.${options.contractName}`,
    };
  } catch (error) {
    console.error('Deployment error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown deployment error',
    };
  }
}

export function validateContractName(name: string): boolean {
  // Contract names must be 1-128 characters, alphanumeric with hyphens
  const regex = /^[a-zA-Z][a-zA-Z0-9-]{0,127}$/;
  return regex.test(name);
}

export function estimateDeploymentFee(contractCode: string): number {
  // Basic fee estimation based on contract size
  const baseFeeMicroStx = 1000000; // 1 STX base fee
  const perByteFee = 1000; // Additional fee per byte
  const contractSize = new Blob([contractCode]).size;
  
  return baseFeeMicroStx + (contractSize * perByteFee);
}

export async function getContractInfo(contractId: string, network: 'testnet' | 'mainnet') {
  const apiUrl = network === 'mainnet'
    ? 'https://api.mainnet.hiro.so'
    : 'https://api.testnet.hiro.so';
    
  try {
    const response = await fetch(`${apiUrl}/v2/contracts/source/${contractId}`);
    if (!response.ok) {
      throw new Error('Contract not found');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching contract info:', error);
    return null;
  }
}

export async function getTransactionStatus(txId: string, network: 'testnet' | 'mainnet') {
  const apiUrl = network === 'mainnet'
    ? 'https://api.mainnet.hiro.so'
    : 'https://api.testnet.hiro.so';
    
  try {
    const response = await fetch(`${apiUrl}/extended/v1/tx/${txId}`);
    if (!response.ok) {
      throw new Error('Transaction not found');
    }
    
    const data = await response.json();
    return {
      status: data.tx_status,
      blockHeight: data.block_height,
      blockTime: data.block_time,
      fee: data.fee_rate,
    };
  } catch (error) {
    console.error('Error fetching transaction status:', error);
    return null;
  }
}
