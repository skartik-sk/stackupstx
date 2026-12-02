'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function SimpleClarifyPage() {
  const [contractCode, setContractCode] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generateContract = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/contract/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt, 
          template: 'fungible-token',
          provider: 'gemini' 
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        setContractCode(data.contractCode);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error generating contract: ' + error);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-4">
            ✨ Clarify Platform
          </h1>
          <p className="text-xl text-blue-200">
            AI-Powered Smart Contract Development for Stacks
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contract Generator */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
          >
            <h2 className="text-2xl font-semibold text-white mb-4">
              🤖 AI Contract Generator
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Describe your smart contract:
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Create a fungible token with minting capabilities..."
                  className="w-full h-32 px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <button
                onClick={generateContract}
                disabled={isLoading || !prompt.trim()}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? '🔄 Generating...' : '✨ Generate Contract'}
              </button>
            </div>
          </motion.div>

          {/* Code Editor */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
          >
            <h2 className="text-2xl font-semibold text-white mb-4">
              📝 Clarity Code
            </h2>
            
            <div className="space-y-4">
              <textarea
                value={contractCode}
                onChange={(e) => setContractCode(e.target.value)}
                placeholder="Generated Clarity smart contract will appear here..."
                className="w-full h-64 px-3 py-2 bg-black/20 border border-white/20 rounded-lg text-green-300 font-mono text-sm placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              
              <div className="flex gap-2">
                <button className="flex-1 py-2 px-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all">
                  🧪 Test Contract
                </button>
                <button className="flex-1 py-2 px-4 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all">
                  🚀 Deploy
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Start Guide */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
        >
          <h2 className="text-2xl font-semibold text-white mb-4">🚀 Quick Start</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">1️⃣</div>
              <h3 className="font-semibold text-white mb-2">Generate</h3>
              <p className="text-sm text-blue-200">Describe your contract in plain English</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">2️⃣</div>
              <h3 className="font-semibold text-white mb-2">Edit & Test</h3>
              <p className="text-sm text-blue-200">Customize the generated Clarity code</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">3️⃣</div>
              <h3 className="font-semibold text-white mb-2">Deploy</h3>
              <p className="text-sm text-blue-200">Deploy to Stacks blockchain</p>
            </div>
          </div>
        </motion.div>

        {/* Status */}
        <div className="mt-6 text-center text-blue-200 text-sm">
          <p>Platform Status: ✅ Ready to use • API: Working • AI: Gemini Connected</p>
        </div>
      </div>
    </div>
  );
}
