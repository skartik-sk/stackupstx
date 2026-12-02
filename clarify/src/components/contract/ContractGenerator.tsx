'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Wand2, 
  FileText, 
  Code2, 
  Loader2,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { toast } from 'sonner';

const contractTemplates = [
  {
    id: 'fungible-token',
    name: 'Fungible Token',
    description: 'SIP-010 compliant fungible token with minting and burning',
    icon: '🪙',
    prompt: 'Create a fungible token contract with minting, burning, and transfer capabilities'
  },
  {
    id: 'nft',
    name: 'NFT Collection',
    description: 'SIP-009 compliant NFT collection with metadata',
    icon: '🖼️',
    prompt: 'Create an NFT collection contract with minting and metadata support'
  },
  {
    id: 'dao',
    name: 'DAO Governance',
    description: 'Decentralized governance with proposal and voting system',
    icon: '🏛️',
    prompt: 'Create a DAO governance contract with proposal creation and voting mechanisms'
  },
  {
    id: 'defi',
    name: 'DeFi Protocol',
    description: 'Decentralized finance protocol with staking and rewards',
    icon: '💰',
    prompt: 'Create a DeFi protocol with staking, rewards, and liquidity management'
  },
  {
    id: 'marketplace',
    name: 'NFT Marketplace',
    description: 'Buy and sell NFTs with escrow functionality',
    icon: '🛍️',
    prompt: 'Create an NFT marketplace contract with listing, buying, and escrow features'
  },
  {
    id: 'multisig',
    name: 'Multi-Signature Wallet',
    description: 'Multi-signature wallet with configurable threshold',
    icon: '🔐',
    prompt: 'Create a multi-signature wallet contract with configurable signing threshold'
  }
];

export function ContractGenerator() {
  const { 
    contractName,
    contractCode,
    setContractName,
    setContractCode,
    setActiveTab,
    addContract,
    isLoading,
    setLoading,
    selectedAIProvider
  } = useAppStore();

  const [prompt, setPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedTemplate) {
      toast.error('Please enter a description or select a template');
      return;
    }

    if (!contractName.trim()) {
      toast.error('Please enter a contract name');
      return;
    }

    setLoading(true);

    try {
      const generatePrompt = selectedTemplate 
        ? contractTemplates.find(t => t.id === selectedTemplate)?.prompt || prompt
        : prompt;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: generatePrompt,
          contractType: selectedTemplate,
          contractName: contractName.trim()
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Generation failed');
      }

      const data = await response.json();
      
      if (data.success) {
        setContractCode(data.result);
        
        // Add to contracts list
        const newContract = {
          id: `contract-${Date.now()}`,
          name: contractName,
          description: generatePrompt,
          code: data.result,
          deploymentStatus: 'draft' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        addContract(newContract);
        
        toast.success('Contract generated successfully!');
        setActiveTab('edit');
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast.error(`Generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (template: typeof contractTemplates[0]) => {
    setSelectedTemplate(selectedTemplate === template.id ? null : template.id);
    if (selectedTemplate !== template.id) {
      setPrompt(template.prompt);
    } else {
      setPrompt('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Generate Smart Contract</h2>
        <p className="text-gray-400">
          Describe your contract in natural language and let AI generate the Clarity code
        </p>
      </motion.div>

      {/* Contract Name Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card-dark p-6"
      >
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Contract Name
        </label>
        <input
          type="text"
          value={contractName}
          onChange={(e) => setContractName(e.target.value)}
          className="input-primary"
          placeholder="my-awesome-contract"
          disabled={isLoading}
        />
        <p className="text-xs text-gray-500 mt-1">
          Use lowercase letters, numbers, and hyphens only
        </p>
      </motion.div>

      {/* Templates */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card-dark p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Quick Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contractTemplates.map((template, index) => (
            <motion.button
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              onClick={() => handleTemplateSelect(template)}
              disabled={isLoading}
              className={`
                p-4 text-left rounded-lg border-2 transition-all duration-200 hover:scale-105
                ${selectedTemplate === template.id
                  ? 'border-blue-500 bg-blue-500/10 text-white'
                  : 'border-gray-600 hover:border-gray-500 text-gray-300 hover:text-white'
                }
                ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{template.icon}</span>
                {selectedTemplate === template.id && (
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                )}
              </div>
              <h4 className="font-semibold mb-1">{template.name}</h4>
              <p className="text-sm text-gray-400">{template.description}</p>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Custom Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card-dark p-6"
      >
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Contract Description
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="input-primary h-32 resize-none"
          placeholder="Describe your contract requirements in detail..."
          disabled={isLoading}
        />
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-500">
            Be specific about functionality, access controls, and data structures
          </p>
          <span className="text-xs text-gray-500">
            {prompt.length}/1000
          </span>
        </div>
      </motion.div>

      {/* AI Provider Status */}
      {selectedAIProvider && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card-dark p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm text-gray-300">
                Using {selectedAIProvider.charAt(0).toUpperCase() + selectedAIProvider.slice(1)} AI
              </span>
            </div>
            {!isLoading && (
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <CheckCircle className="w-3 h-3" />
                <span>Ready</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Generate Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <button
          onClick={handleGenerate}
          disabled={isLoading || (!prompt.trim() && !selectedTemplate)}
          className={`
            inline-flex items-center space-x-3 px-8 py-4 text-lg font-semibold rounded-xl
            transition-all duration-200 transform
            ${isLoading || (!prompt.trim() && !selectedTemplate)
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white hover:scale-105 shadow-xl hover:shadow-2xl'
            }
          `}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Generating Contract...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-6 h-6" />
              <span>Generate Contract</span>
            </>
          )}
        </button>
      </motion.div>

      {/* Help Section */}
      {!contractCode && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card-dark p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
            Tips for Better Generation
          </h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-start space-x-2">
              <span className="text-blue-400 font-mono text-xs mt-1">•</span>
              <span>Be specific about the contract's main functionality</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-blue-400 font-mono text-xs mt-1">•</span>
              <span>Mention any access controls or admin functions needed</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-blue-400 font-mono text-xs mt-1">•</span>
              <span>Include data structures like maps or variables required</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-blue-400 font-mono text-xs mt-1">•</span>
              <span>Specify any SIP standards that should be followed</span>
            </li>
          </ul>
        </motion.div>
      )}
    </div>
  );
}
