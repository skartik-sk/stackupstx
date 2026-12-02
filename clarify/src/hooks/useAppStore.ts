import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppState, TabId, Contract, TestResult, DeploymentResult, AIProvider } from '@/types';

interface AppStore extends AppState {
  // UI Actions
  setActiveTab: (tab: TabId) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Contract Actions
  setContractCode: (code: string) => void;
  setContractName: (name: string) => void;
  addContract: (contract: Contract) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  deleteContract: (id: string) => void;
  setCurrentContract: (contract: Contract | null) => void;
  
  // Test Actions
  setTestResults: (results: TestResult[]) => void;
  addTestResult: (result: TestResult) => void;
  setIsTestRunning: (running: boolean) => void;
  clearTestResults: () => void;
  
  // Deployment Actions
  setDeploymentStatus: (status: AppState['deploymentStatus']) => void;
  setDeploymentResult: (result: DeploymentResult | null) => void;
  
  // Progress Actions
  setProjectProgress: (progress: number) => void;
  
  // AI Actions
  setSelectedAIProvider: (provider: AIProvider['id']) => void;
  setAvailableProviders: (providers: AIProvider[]) => void;
  
  // Utility Actions
  reset: () => void;
}

const initialState: AppState = {
  // UI State
  activeTab: 'generate',
  isLoading: false,
  error: null,
  
  // Contract State
  contractCode: '',
  contractName: 'my-contract',
  contracts: [],
  currentContract: null,
  
  // Test State
  testResults: [],
  isTestRunning: false,
  
  // Deployment State
  deploymentStatus: 'idle',
  deploymentResult: null,
  
  // Progress State
  projectProgress: 0,
  
  // AI State
  selectedAIProvider: 'gemini',
  availableProviders: [
    { id: 'gemini', name: 'Google Gemini', available: false, configured: false },
    { id: 'openai', name: 'OpenAI GPT', available: false, configured: false },
    { id: 'claude', name: 'Anthropic Claude', available: false, configured: false },
  ],
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // UI Actions
      setActiveTab: (tab) => set({ activeTab: tab }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      
      // Contract Actions
      setContractCode: (code) => set({ contractCode: code }),
      setContractName: (name) => set({ contractName: name }),
      
      addContract: (contract) => 
        set((state) => ({ 
          contracts: [...state.contracts, contract],
          currentContract: contract,
          contractCode: contract.code,
          contractName: contract.name
        })),
        
      updateContract: (id, updates) =>
        set((state) => {
          const updatedContracts = state.contracts.map(contract =>
            contract.id === id ? { ...contract, ...updates, updatedAt: new Date() } : contract
          );
          const currentContract = state.currentContract?.id === id 
            ? { ...state.currentContract, ...updates, updatedAt: new Date() }
            : state.currentContract;
            
          return {
            contracts: updatedContracts,
            currentContract
          };
        }),
        
      deleteContract: (id) =>
        set((state) => ({
          contracts: state.contracts.filter(c => c.id !== id),
          currentContract: state.currentContract?.id === id ? null : state.currentContract,
        })),
        
      setCurrentContract: (contract) => 
        set({ 
          currentContract: contract,
          contractCode: contract?.code || '',
          contractName: contract?.name || 'my-contract'
        }),
      
      // Test Actions
      setTestResults: (results) => set({ testResults: results }),
      addTestResult: (result) => 
        set((state) => ({ testResults: [...state.testResults, result] })),
      setIsTestRunning: (running) => set({ isTestRunning: running }),
      clearTestResults: () => set({ testResults: [] }),
      
      // Deployment Actions
      setDeploymentStatus: (status) => set({ deploymentStatus: status }),
      setDeploymentResult: (result) => set({ deploymentResult: result }),
      
      // Progress Actions
      setProjectProgress: (progress) => set({ projectProgress: progress }),
      
      // AI Actions
      setSelectedAIProvider: (provider) => set({ selectedAIProvider: provider }),
      setAvailableProviders: (providers) => set({ availableProviders: providers }),
      
      // Utility Actions
      reset: () => set(initialState),
    }),
    {
      name: 'clarify-app-store',
      partialize: (state) => ({
        contracts: state.contracts,
        contractCode: state.contractCode,
        contractName: state.contractName,
        selectedAIProvider: state.selectedAIProvider,
        projectProgress: state.projectProgress,
      }),
    }
  )
);
