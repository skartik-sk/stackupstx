export type TabId = 'generate' | 'edit' | 'test' | 'deploy' | 'monitor';

export interface Contract {
  id: string;
  name: string;
  description: string;
  code: string;
  abi?: any;
  deploymentStatus: 'draft' | 'testing' | 'deployed' | 'failed';
  deploymentTxId?: string;
  contractId?: string;
  network?: 'testnet' | 'mainnet' | 'devnet';
  createdAt: Date;
  updatedAt: Date;
}

export interface TestResult {
  id: string;
  contractId: string;
  testName: string;
  status: 'passed' | 'failed' | 'error' | 'skipped';
  output: string;
  errorMessage?: string;
  gasUsed?: number;
  executionTime: number;
  timestamp: Date;
  category: 'unit' | 'integration' | 'security' | 'performance';
}

export interface DeploymentResult {
  success: boolean;
  txId?: string;
  contractId?: string;
  error?: string;
  estimatedFee?: number;
  actualFee?: number;
  blockHeight?: number;
  timestamp?: Date;
  explorerUrl?: string;
}

export interface AIProvider {
  id: 'openai' | 'gemini' | 'claude';
  name: string;
  available: boolean;
  configured: boolean;
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  category: 'unit' | 'integration' | 'security' | 'performance';
  function: string;
  inputs: any[];
  expectedOutput: any;
}

export interface AppState {
  // UI State
  activeTab: TabId;
  isLoading: boolean;
  error: string | null;
  
  // Contract State
  contractCode: string;
  contractName: string;
  contracts: Contract[];
  currentContract: Contract | null;
  
  // Test State
  testResults: TestResult[];
  isTestRunning: boolean;
  
  // Deployment State
  deploymentStatus: 'idle' | 'deploying' | 'deployed' | 'failed';
  deploymentResult: DeploymentResult | null;
  
  // Progress State
  projectProgress: number;
  
  // AI State
  selectedAIProvider: AIProvider['id'];
  availableProviders: AIProvider[];
}

export interface AppStore extends AppState {
  // Tab Actions
  setActiveTab: (tab: TabId) => void;
  
  // Contract Actions
  setContractCode: (code: string) => void;
  setContractName: (name: string) => void;
  addContract: (contract: Contract) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  removeContract: (id: string) => void;
  setCurrentContract: (contract: Contract | null) => void;
  
  // Testing Actions
  setTestResults: (results: TestResult[]) => void;
  addTestResult: (result: TestResult) => void;
  setIsTestRunning: (running: boolean) => void;
  clearTestResults: () => void;
  
  // Deployment Actions
  setDeploymentStatus: (status: AppState['deploymentStatus']) => void;
  setDeploymentResult: (result: DeploymentResult) => void;
  
  // UI Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Progress Actions
  setProjectProgress: (progress: number) => void;
  
  // AI Actions
  setSelectedAIProvider: (provider: AIProvider['id']) => void;
  setAvailableProviders: (providers: AIProvider[]) => void;
  
  // Combined Actions
  getAppSummary: () => {
    contracts: Contract[];
    contractCode: string;
    contractName: string;
    selectedAIProvider: AIProvider['id'];
    projectProgress: number;
  };
}

export interface Tab {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  color: string;
}
