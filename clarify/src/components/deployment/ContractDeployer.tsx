'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Loader2, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export function ContractDeployer() {
  const { contractCode, contractName, deploymentStatus } = useAppStore();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
            <Rocket className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Deploy Contract</h2>
            <p className="text-gray-400">Deploy your contract to the Stacks blockchain</p>
          </div>
        </div>
      </motion.div>

      {!contractCode ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-dark p-12 text-center"
        >
          <Rocket className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <h3 className="text-xl font-semibold text-white mb-2">No Contract Ready</h3>
          <p className="text-gray-400">Generate and test a contract first</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-dark p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Deploy {contractName}</h3>
          
          <div className="space-y-4">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <p className="text-sm text-gray-300 mb-2">Contract Name</p>
              <p className="font-mono text-white">{contractName}</p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <p className="text-sm text-gray-300 mb-2">Network</p>
              <select className="w-full px-3 py-2 bg-gray-600 rounded border border-gray-500 text-white">
                <option value="testnet">Testnet</option>
                <option value="mainnet">Mainnet</option>
              </select>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <p className="text-sm text-gray-300 mb-2">Estimated Fee</p>
              <p className="text-white">0.05 STX (~$2.50)</p>
            </div>
            
            {deploymentStatus === 'idle' && (
              <button className="w-full btn-primary flex items-center justify-center space-x-2 py-3">
                <Rocket className="w-5 h-5" />
                <span>Deploy Contract</span>
              </button>
            )}
            
            {deploymentStatus === 'deploying' && (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-white">Deploying contract...</p>
                <p className="text-sm text-gray-400">This may take a few moments</p>
              </div>
            )}
            
            {deploymentStatus === 'deployed' && (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <p className="text-xl font-semibold text-white mb-2">Contract Deployed!</p>
                <p className="text-gray-400 mb-6">Your contract is now live on the blockchain</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button className="btn-secondary">View on Explorer</button>
                  <button className="btn-primary">Generate SDK</button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
