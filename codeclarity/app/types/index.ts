export interface Contract {
  id: string;
  name: string;
  description: string;
  code: string;
  abi?: any;
  deploymentStatus: 'draft' | 'testing' | 'deployed';
  deploymentTxId?: string;
  address?: string;
  network?: 'testnet' | 'mainnet';
  createdAt: Date;
  updatedAt: Date;
}

export interface TestResult {
  id: string;
  contractId: string;
  testName: string;
  status: 'passed' | 'failed' | 'pending';
  output: string;
  executionTime: number;
  timestamp: Date;
}

export interface DeploymentConfig {
  network: 'testnet' | 'mainnet';
  fee?: number;
  nonce?: number;
}

export interface GenerateRequest {
  prompt: string;
  contractType?: 'fungible-token' | 'nft' | 'dao' | 'defi' | 'custom';
  features?: string[];
}

export interface ContractFunction {
  name: string;
  access: 'public' | 'read-only' | 'private';
  args: Array<{
    name: string;
    type: string;
  }>;
  outputs: {
    type: string;
  };
}
