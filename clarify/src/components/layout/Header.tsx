'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Settings, BarChart3, Zap, Github, Twitter } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';

interface HeaderProps {
  onToggleProgress: () => void;
  onToggleAISettings: () => void;
}

export function Header({ onToggleProgress, onToggleAISettings }: HeaderProps) {
  const { selectedAIProvider, availableProviders } = useAppStore();
  
  const selectedProvider = availableProviders.find(p => p.id === selectedAIProvider);

  return (
    <motion.header 
      initial={{ y: -64 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-xl border-b border-gray-800"
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg"
            >
              <Code2 className="w-6 h-6 text-white" />
            </motion.div>
            
            <div>
              <h1 className="text-xl font-bold gradient-text">Clarify</h1>
              <p className="text-xs text-gray-400">AI-Powered Smart Contract Platform</p>
            </div>
          </div>

          {/* AI Provider Status */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-3 py-1.5 glass-card-dark rounded-lg">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm text-gray-300">
                {selectedProvider?.name || 'No AI Provider'}
              </span>
              {selectedProvider && (
                <Zap className="w-4 h-4 text-yellow-400" />
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Progress Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggleProgress}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 tooltip"
              title="Toggle Progress Panel"
            >
              <BarChart3 className="w-5 h-5" />
              <span className="tooltip-text">Progress</span>
            </motion.button>

            {/* AI Settings */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggleAISettings}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 tooltip"
              title="AI Configuration"
            >
              <Settings className="w-5 h-5" />
              <span className="tooltip-text">AI Settings</span>
            </motion.button>

            {/* Social Links */}
            <div className="hidden sm:flex items-center space-x-1 ml-2 pl-2 border-l border-gray-700">
              <motion.a
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
              >
                <Github className="w-4 h-4" />
              </motion.a>
              
              <motion.a
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
              >
                <Twitter className="w-4 h-4" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
