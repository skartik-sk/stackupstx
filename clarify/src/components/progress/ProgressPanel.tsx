'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { X, BarChart3 } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

interface ProgressPanelProps {
  onClose: () => void;
}

export function ProgressPanel({ onClose }: ProgressPanelProps) {
  const { projectProgress, contracts } = useAppStore();

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <h3 className="font-semibold text-white">Project Progress</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 rounded-lg p-4"
        >
          <h4 className="text-sm font-medium text-gray-300 mb-3">Overall Progress</h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Completion</span>
              <span className="text-white">{projectProgress}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${projectProgress}%` }}
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 rounded-lg p-4"
        >
          <h4 className="text-sm font-medium text-gray-300 mb-3">Contracts ({contracts.length})</h4>
          {contracts.length > 0 ? (
            <div className="space-y-2">
              {contracts.map((contract, index) => (
                <div key={contract.id} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-300">{contract.name}</span>
                  <span className={`text-xs px-2 py-1 rounded badge ${
                    contract.deploymentStatus === 'deployed' ? 'badge-success' :
                    contract.deploymentStatus === 'draft' ? 'badge-info' :
                    'badge-warning'
                  }`}>
                    {contract.deploymentStatus}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No contracts yet</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 rounded-lg p-4"
        >
          <h4 className="text-sm font-medium text-gray-300 mb-3">Recent Activity</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-gray-400">
              <div className="w-2 h-2 bg-blue-400 rounded-full" />
              <span>Project initialized</span>
            </div>
            {contracts.length > 0 && (
              <div className="flex items-center space-x-2 text-gray-400">
                <div className="w-2 h-2 bg-green-400 rounded-full" />
                <span>Contract generated</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
