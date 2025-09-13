import { useState, useEffect } from 'react';
import { contractEventService } from './contract-utils';

export interface TransactionStatus {
  txId: string;
  status: 'pending' | 'success' | 'failed';
  blockHeight?: number;
  timestamp?: number;
  error?: string;
  contractEvents?: any[];
}

export class TransactionMonitor {
  private monitoredTransactions: Map<string, TransactionStatus> = new Map();
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startMonitoring();
  }

  // Start monitoring transactions
  private startMonitoring() {
    this.monitoringInterval = setInterval(async () => {
      await this.checkAllTransactions();
    }, 10000); // Check every 10 seconds
  }

  // Stop monitoring transactions
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Add transaction to monitor
  async monitorTransaction(txId: string): Promise<TransactionStatus> {
    const status: TransactionStatus = {
      txId,
      status: 'pending',
    };

    this.monitoredTransactions.set(txId, status);
    await contractEventService.emit('global', 'TransactionAdded', status);

    return status;
  }

  // Check all monitored transactions
  private async checkAllTransactions() {
    const apiUrl = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet'
      ? 'https://api.hiro.so'
      : 'https://api.testnet.hiro.so';

    const txIds = Array.from(this.monitoredTransactions.keys());

    if (txIds.length === 0) return;

    try {
      // Batch check transactions
      const promises = txIds.map(async (txId) => {
        try {
          const response = await fetch(`${apiUrl}/extended/v1/tx/${txId}`);
          const txInfo = await response.json();

          const currentStatus = this.monitoredTransactions.get(txId);
          if (!currentStatus) return;

          const newStatus: TransactionStatus = {
            ...currentStatus,
            txId,
            status: this.mapTransactionStatus(txInfo.tx_status),
            blockHeight: txInfo.block_height,
            timestamp: txInfo.burn_block_time_iso ? new Date(txInfo.burn_block_time_iso).getTime() : undefined,
            error: txInfo.tx_result?.error,
            contractEvents: txInfo.events || [],
          };

          // Only update if status changed
          if (currentStatus.status !== newStatus.status) {
            this.monitoredTransactions.set(txId, newStatus);
            await contractEventService.emit('global', 'TransactionUpdated', newStatus);

            // Emit specific events
            if (newStatus.status === 'success') {
              await contractEventService.emit('global', 'TransactionSuccess', newStatus);
            } else if (newStatus.status === 'failed') {
              await contractEventService.emit('global', 'TransactionFailed', newStatus);
            }
          }

          // Remove old transactions (older than 1 hour)
          if (newStatus.timestamp && Date.now() - newStatus.timestamp > 3600000) {
            this.monitoredTransactions.delete(txId);
            await contractEventService.emit('global', 'TransactionRemoved', newStatus);
          }
        } catch (error) {
          console.error(`Error checking transaction ${txId}:`, error);
        }
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Error checking transactions:', error);
    }
  }

  // Map Hiro API status to our status
  private mapTransactionStatus(apiStatus: string): TransactionStatus['status'] {
    switch (apiStatus) {
      case 'success':
        return 'success';
      case 'abort_by_response':
      case 'abort_by_post_condition':
        return 'failed';
      case 'pending':
        return 'pending';
      default:
        return 'pending';
    }
  }

  // Get transaction status
  getTransactionStatus(txId: string): TransactionStatus | undefined {
    return this.monitoredTransactions.get(txId);
  }

  // Get all monitored transactions
  getAllTransactions(): TransactionStatus[] {
    return Array.from(this.monitoredTransactions.values());
  }

  // Get transactions by status
  getTransactionsByStatus(status: TransactionStatus['status']): TransactionStatus[] {
    return this.getAllTransactions().filter(tx => tx.status === status);
  }

  // Wait for transaction completion
  async waitForTransaction(txId: string, timeout: number = 300000): Promise<TransactionStatus> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();

      const checkInterval = setInterval(() => {
        const status = this.getTransactionStatus(txId);

        if (!status) {
          clearInterval(checkInterval);
          reject(new Error('Transaction not found in monitor'));
          return;
        }

        if (status.status === 'success') {
          clearInterval(checkInterval);
          resolve(status);
          return;
        }

        if (status.status === 'failed') {
          clearInterval(checkInterval);
          reject(new Error(status.error || 'Transaction failed'));
          return;
        }

        // Check timeout
        if (Date.now() - startTime > timeout) {
          clearInterval(checkInterval);
          reject(new Error('Transaction timeout'));
        }
      }, 2000);

      // Also listen for events
      const successHandler = (data: TransactionStatus) => {
        if (data.txId === txId) {
          clearInterval(checkInterval);
          resolve(data);
        }
      };

      const failureHandler = (data: TransactionStatus) => {
        if (data.txId === txId) {
          clearInterval(checkInterval);
          reject(new Error(data.error || 'Transaction failed'));
        }
      };

      contractEventService.subscribe('global', 'TransactionSuccess', successHandler);
      contractEventService.subscribe('global', 'TransactionFailed', failureHandler);

      // Clean up listeners after timeout
      setTimeout(() => {
        contractEventService.unsubscribe('global', 'TransactionSuccess', successHandler);
        contractEventService.unsubscribe('global', 'TransactionFailed', failureHandler);
      }, timeout);
    });
  }

  // Get transaction statistics
  getStatistics() {
    const transactions = this.getAllTransactions();
    const stats = {
      total: transactions.length,
      pending: transactions.filter(tx => tx.status === 'pending').length,
      success: transactions.filter(tx => tx.status === 'success').length,
      failed: transactions.filter(tx => tx.status === 'failed').length,
      averageConfirmationTime: this.calculateAverageConfirmationTime(transactions),
    };

    return stats;
  }

  // Calculate average confirmation time
  private calculateAverageConfirmationTime(transactions: TransactionStatus[]): number {
    const completedTransactions = transactions.filter(tx =>
      tx.status !== 'pending' && tx.timestamp
    );

    if (completedTransactions.length === 0) return 0;

    const totalTime = completedTransactions.reduce((sum, tx) => {
      // This is a simplified calculation - in practice, you'd need the submission time
      return sum + (tx.timestamp || 0);
    }, 0);

    return totalTime / completedTransactions.length;
  }

  // Clear old transactions
  clearOldTransactions(maxAge: number = 3600000) {
    const cutoffTime = Date.now() - maxAge;

    for (const [txId, status] of this.monitoredTransactions.entries()) {
      if (status.timestamp && status.timestamp < cutoffTime) {
        this.monitoredTransactions.delete(txId);
      }
    }
  }
}

// Export singleton instance
export const transactionMonitor = new TransactionMonitor();

// React hook for transaction monitoring
export function useTransactionMonitor() {
  const [transactions, setTransactions] = useState<TransactionStatus[]>([]);
  const [statistics, setStatistics] = useState<any>(null);

  useEffect(() => {
    // Subscribe to transaction events
    const updateHandler = () => {
      setTransactions(transactionMonitor.getAllTransactions());
      setStatistics(transactionMonitor.getStatistics());
    };

    contractEventService.subscribe('global', 'TransactionAdded', updateHandler);
    contractEventService.subscribe('global', 'TransactionUpdated', updateHandler);
    contractEventService.subscribe('global', 'TransactionRemoved', updateHandler);

    // Initial load
    updateHandler();

    return () => {
      contractEventService.unsubscribe('global', 'TransactionAdded', updateHandler);
      contractEventService.unsubscribe('global', 'TransactionUpdated', updateHandler);
      contractEventService.unsubscribe('global', 'TransactionRemoved', updateHandler);
    };
  }, []);

  return {
    transactions,
    statistics,
    monitorTransaction: transactionMonitor.monitorTransaction.bind(transactionMonitor),
    getTransactionStatus: transactionMonitor.getTransactionStatus.bind(transactionMonitor),
    waitForTransaction: transactionMonitor.waitForTransaction.bind(transactionMonitor),
  };
}