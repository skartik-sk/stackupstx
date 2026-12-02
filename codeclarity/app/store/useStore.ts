import { create } from 'zustand';
import { Contract, TestResult } from '@/app/types';

interface AppState {
  // Contract state
  contracts: Contract[];
  currentContract: Contract | null;
  contractCode: string;
  
  // Test state
  testResults: TestResult[];
  isTestRunning: boolean;
  
  // Deployment state
  deploymentStatus: 'idle' | 'deploying' | 'deployed' | 'error';
  deploymentTxId: string | null;
  
  // UI state
  isGenerating: boolean;
  isEditing: boolean;
  activeTab: 'generate' | 'edit' | 'test' | 'deploy' | 'monitor';
  
  // Actions
  setContractCode: (code: string) => void;
  addContract: (contract: Contract) => void;
  setCurrentContract: (contract: Contract | null) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  deleteContract: (id: string) => void;
  
  setTestResults: (results: TestResult[]) => void;
  addTestResult: (result: TestResult) => void;
  setIsTestRunning: (running: boolean) => void;
  
  setDeploymentStatus: (status: 'idle' | 'deploying' | 'deployed' | 'error') => void;
  setDeploymentTxId: (txId: string | null) => void;
  
  setIsGenerating: (generating: boolean) => void;
  setIsEditing: (editing: boolean) => void;
  setActiveTab: (tab: 'generate' | 'edit' | 'test' | 'deploy' | 'monitor') => void;
  
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  // Initial state
  contracts: [],
  currentContract: null,
  contractCode: '',
  testResults: [],
  isTestRunning: false,
  deploymentStatus: 'idle',
  deploymentTxId: null,
  isGenerating: false,
  isEditing: false,
  activeTab: 'generate',
  
  // Contract actions
  setContractCode: (code) => set({ contractCode: code }),
  
  addContract: (contract) => 
    set((state) => ({ 
      contracts: [...state.contracts, contract],
      currentContract: contract 
    })),
  
  setCurrentContract: (contract) => 
    set({ 
      currentContract: contract,
      contractCode: contract?.code || '' 
    }),
  
  updateContract: (id, updates) =>
    set((state) => ({
      contracts: state.contracts.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
      currentContract:
        state.currentContract?.id === id
          ? { ...state.currentContract, ...updates }
          : state.currentContract,
    })),
  
  deleteContract: (id) =>
    set((state) => ({
      contracts: state.contracts.filter((c) => c.id !== id),
      currentContract:
        state.currentContract?.id === id ? null : state.currentContract,
    })),
  
  // Test actions
  setTestResults: (results) => set({ testResults: results }),
  addTestResult: (result) =>
    set((state) => ({ testResults: [...state.testResults, result] })),
  setIsTestRunning: (running) => set({ isTestRunning: running }),
  
  // Deployment actions
  setDeploymentStatus: (status) => set({ deploymentStatus: status }),
  setDeploymentTxId: (txId) => set({ deploymentTxId: txId }),
  
  // UI actions
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  setIsEditing: (editing) => set({ isEditing: editing }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  // Reset
  reset: () =>
    set({
      contracts: [],
      currentContract: null,
      contractCode: '',
      testResults: [],
      isTestRunning: false,
      deploymentStatus: 'idle',
      deploymentTxId: null,
      isGenerating: false,
      isEditing: false,
      activeTab: 'generate',
    }),
}))
