'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TestTube, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

export function TestRunner() {
  const { contractCode, contractName, testResults, isTestRunning } = useAppStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
            <TestTube className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Test Runner</h2>
            <p className="text-gray-400">Run comprehensive tests for your contract</p>
          </div>
        </div>
        
        <button 
          className="btn-success flex items-center space-x-2"
          disabled={!contractCode || isTestRunning}
        >
          <Play className="w-4 h-4" />
          <span>{isTestRunning ? 'Running Tests...' : 'Run Tests'}</span>
        </button>
      </motion.div>

      {!contractCode ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-dark p-12 text-center"
        >
          <TestTube className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <h3 className="text-xl font-semibold text-white mb-2">No Contract to Test</h3>
          <p className="text-gray-400">Generate or edit a contract first</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-dark p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Test Results for {contractName}</h3>
          
          {testResults.length > 0 ? (
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'passed'
                      ? 'bg-green-900/20 border-green-800'
                      : 'bg-red-900/20 border-red-800'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {result.status === 'passed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className="font-medium text-white">{result.testName}</span>
                    <span className="text-sm text-gray-400">
                      ({result.executionTime}ms)
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">{result.output}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">No test results yet. Click "Run Tests" to start testing.</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
