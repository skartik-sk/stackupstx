'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, CheckCircle, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export function AIProviderSelector() {
  const { selectedAIProvider, availableProviders, setSelectedAIProvider } = useAppStore();

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">AI Provider</h3>
        <p className="text-sm text-gray-400">Choose your preferred AI provider for contract generation</p>
      </div>

      <div className="space-y-3">
        {availableProviders.map((provider) => (
          <motion.button
            key={provider.id}
            onClick={() => setSelectedAIProvider(provider.id)}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
              selectedAIProvider === provider.id
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  provider.id === 'gemini' ? 'bg-blue-600' :
                  provider.id === 'openai' ? 'bg-green-600' :
                  'bg-purple-600'
                }`}>
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-white">{provider.name}</h4>
                  <p className="text-xs text-gray-400">
                    {provider.configured ? 'Configured' : 'Available'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {selectedAIProvider === provider.id && (
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                )}
                <div className={`w-2 h-2 rounded-full ${
                  provider.available ? 'bg-green-400' : 'bg-gray-400'
                }`} />
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-gray-300 mb-1">Configuration Required</p>
            <p className="text-gray-400">
              Add your API keys to environment variables to enable AI features.
              The app will work with mock generation for now.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
