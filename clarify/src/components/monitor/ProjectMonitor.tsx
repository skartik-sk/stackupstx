'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Monitor } from 'lucide-react';

export function ProjectMonitor() {
  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-dark p-12 text-center"
      >
        <Monitor className="w-16 h-16 mx-auto mb-4 text-gray-500" />
        <h3 className="text-xl font-semibold text-white mb-2">Contract Monitor</h3>
        <p className="text-gray-400">Deploy a contract to start monitoring its activity</p>
      </motion.div>
    </div>
  );
}
