'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Tab } from '@/types';

interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function TabNavigation({ tabs, activeTab, onTabChange }: TabNavigationProps) {
  return (
    <nav className="flex space-x-1 overflow-x-auto scrollbar-hide">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              relative flex items-center space-x-2 px-6 py-4 font-medium text-sm whitespace-nowrap
              transition-all duration-200 border-b-2 group
              ${isActive 
                ? 'text-white border-blue-500' 
                : 'text-gray-400 hover:text-gray-200 border-transparent hover:border-gray-600'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Background gradient on hover */}
            {!isActive && (
              <motion.div
                className="absolute inset-0 bg-white/5 rounded-t-lg opacity-0 group-hover:opacity-100"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
            )}
            
            {/* Active tab background */}
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-white/5 rounded-t-lg"
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30
                }}
              />
            )}
            
            {/* Icon with gradient */}
            <div className={`relative z-10 p-1 rounded-md ${isActive ? `bg-gradient-to-r ${tab.color}` : ''}`}>
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : ''}`} />
            </div>
            
            {/* Tab label */}
            <span className="relative z-10">{tab.label}</span>
            
            {/* Active indicator */}
            {isActive && (
              <motion.div
                className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${tab.color} rounded-full`}
                layoutId="activeTabIndicator"
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30
                }}
              />
            )}
            
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
              {tab.description}
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          </motion.button>
        );
      })}
    </nav>
  );
}

/* Add scrollbar-hide utility to globals.css if not already present */
