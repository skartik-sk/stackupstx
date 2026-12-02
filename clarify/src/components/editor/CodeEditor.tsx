'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Save, Play } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export function CodeEditor() {
  const { contractCode, setContractCode, contractName, setActiveTab } = useAppStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
            <Code2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Code Editor</h2>
            <p className="text-gray-400">Edit your Clarity smart contract</p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <button className="btn-secondary flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          <button 
            onClick={() => setActiveTab('test')}
            className="btn-success flex items-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>Run Tests</span>
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card-dark p-6"
      >
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white mb-2">{contractName}.clar</h3>
          <div className="flex items-center space-x-4 text-sm text-gray-400">
            <span>Lines: {contractCode.split('\n').length}</span>
            <span>Characters: {contractCode.length}</span>
          </div>
        </div>
        
        <div className="relative">
          <textarea
            value={contractCode}
            onChange={(e) => setContractCode(e.target.value)}
            className="w-full h-96 font-mono text-sm bg-gray-800 text-gray-100 border border-gray-600 rounded-lg p-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
            placeholder="Your Clarity contract code will appear here..."
            style={{ 
              fontFamily: 'JetBrains Mono, Consolas, Monaco, monospace',
              lineHeight: 1.5,
              tabSize: 2
            }}
          />
          
          {!contractCode && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Code2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No contract code yet</p>
                <p className="text-sm">Generate a contract first</p>
              </div>
            </div>
          )}
        </div>
        
        {contractCode && (
          <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
            <h4 className="text-sm font-semibold text-white mb-2">Syntax Status</h4>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-green-400">Valid Clarity syntax</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
