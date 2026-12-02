'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Code2, 
  TestTube, 
  Rocket, 
  Monitor,
  Terminal,
  Download,
  Plus,
  Settings,
  Zap,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { TabNavigation } from '@/components/ui/TabNavigation';
import { ContractGenerator } from '@/components/contract/ContractGenerator';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { TestRunner } from '@/components/testing/TestRunner';
import { ContractDeployer } from '@/components/deployment/ContractDeployer';
import { ProjectMonitor } from '@/components/monitor/ProjectMonitor';
import { ProgressPanel } from '@/components/progress/ProgressPanel';
import { AIProviderSelector } from '@/components/ai/AIProviderSelector';
import { useAppStore } from '@/hooks/useAppStore';
import { toast } from 'sonner';

const tabs = [
  {
    id: 'generate',
    label: 'Generate',
    icon: Sparkles,
    description: 'AI-powered contract generation',
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'edit',
    label: 'Edit',
    icon: Code2,
    description: 'Advanced code editor with AI assistance',
    color: 'from-blue-500 to-indigo-500'
  },
  {
    id: 'test',
    label: 'Test',
    icon: TestTube,
    description: 'Comprehensive testing with Clarinet SDK',
    color: 'from-green-500 to-teal-500'
  },
  {
    id: 'deploy',
    label: 'Deploy',
    icon: Rocket,
    description: 'One-click deployment to Stacks',
    color: 'from-orange-500 to-red-500'
  },
  {
    id: 'monitor',
    label: 'Monitor',
    icon: Monitor,
    description: 'Real-time contract monitoring',
    color: 'from-cyan-500 to-blue-500'
  }
];

export default function HomePage() {
  const {
    activeTab,
    setActiveTab,
    contractCode,
    contractName,
    projectProgress,
    isLoading,
    error
  } = useAppStore();

  const [showProgressPanel, setShowProgressPanel] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);

  // Welcome animation state
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    // Hide welcome screen after 3 seconds or when user interacts
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as any);
    // Analytics tracking could go here
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'generate':
        return <ContractGenerator />;
      case 'edit':
        return <CodeEditor />;
      case 'test':
        return <TestRunner />;
      case 'deploy':
        return <ContractDeployer />;
      case 'monitor':
        return <ProjectMonitor />;
      default:
        return <ContractGenerator />;
    }
  };

  if (showWelcome) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <Code2 className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl font-bold gradient-text mb-4">
              Clarify
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              AI-Powered Smart Contract Development Platform
            </p>
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header 
        onToggleProgress={() => setShowProgressPanel(!showProgressPanel)}
        onToggleAISettings={() => setShowAISettings(!showAISettings)}
      />
      
      <main className="pt-16">
        {/* Hero Section - shown only on generate tab when no contract */}
        <AnimatePresence>
          {activeTab === 'generate' && !contractCode && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-6 py-16 text-center"
            >
              <div className="max-w-4xl mx-auto">
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-6xl font-bold gradient-text mb-6"
                >
                  Build Smart Contracts
                  <br />
                  <span className="gradient-text-secondary">with AI Power</span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed"
                >
                  From idea to deployed contract in minutes. Generate, test, and deploy 
                  Clarity smart contracts with comprehensive AI assistance and ready-to-use UI components.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12"
                >
                  {[
                    {
                      icon: Sparkles,
                      title: 'AI Generation',
                      description: 'Natural language to Clarity code'
                    },
                    {
                      icon: TestTube,
                      title: 'Auto Testing',
                      description: 'Comprehensive test suites generated'
                    },
                    {
                      icon: Download,
                      title: 'NPX Install',
                      description: 'One command to get SDK in your project'
                    }
                  ].map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      className="glass-card-dark p-6 card-hover"
                    >
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {feature.description}
                      </p>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Tab Navigation */}
        <div className="sticky top-16 z-40 bg-gray-900/95 backdrop-blur-xl border-b border-gray-800">
          <div className="px-6">
            <TabNavigation
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={handleTabChange}
            />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex">
          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${showProgressPanel ? 'mr-80' : ''}`}>
            <div className="px-6 py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Progress Panel */}
          <AnimatePresence>
            {showProgressPanel && (
              <motion.div
                initial={{ x: 320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 320, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed right-0 top-16 h-full w-80 bg-gray-900/95 backdrop-blur-xl border-l border-gray-800 z-30"
              >
                <ProgressPanel onClose={() => setShowProgressPanel(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* AI Settings Modal */}
        <AnimatePresence>
          {showAISettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAISettings(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card-dark p-6 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">AI Configuration</h2>
                  <button
                    onClick={() => setShowAISettings(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ×
                  </button>
                </div>
                <AIProviderSelector />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-xl border-t border-gray-800 px-6 py-3 z-20">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-gray-400">Ready</span>
              </div>
              {contractName && (
                <div className="flex items-center space-x-2">
                  <Code2 className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">{contractName}</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              {projectProgress && (
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">Progress:</span>
                  <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${projectProgress}%` }}
                    />
                  </div>
                  <span className="text-gray-300">{projectProgress}%</span>
                </div>
              )}
              
              <button
                onClick={() => setShowProgressPanel(!showProgressPanel)}
                className="text-gray-400 hover:text-white transition-colors"
                title="Toggle Progress Panel"
              >
                <Terminal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <div className="glass-card-dark p-8 text-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white">Processing...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Toast */}
      {error && toast.error(error)}
    </div>
  );
}
