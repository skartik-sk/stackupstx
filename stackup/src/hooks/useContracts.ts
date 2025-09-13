import { useState } from 'react';
import { contractManager } from '@/lib/contracts';
import { useStacksWallet } from '@/components/auth/swp';
import { toast } from 'react-hot-toast';
import { transactionMonitor } from '@/lib/transaction-monitor';

export interface BountyContractData {
  title: string;
  description: string;
  rewardAmount: number;
  deadline?: Date;
  category?: string;
  requirements?: string[];
}

export interface ProjectContractData {
  title: string;
  description: string;
  milestones: Array<{
    title: string;
    description: string;
    amount: number;
    deadline: Date;
  }>;
}

export interface GrantContractData {
  title: string;
  description: string;
  amount: number;
  organization: string;
  deadline: string;
}

export interface ParticipationData {
  amount: number;
  duration: number;
}

export function useBountyContract() {
  const [loading, setLoading] = useState(false);
  const { selectedAddress } = useStacksWallet();

  const createBounty = async (bountyData: BountyContractData) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      console.log('🎯 Attempting bounty creation with escrow contract...');

      // Try full escrow contract first
      try {
        await contractManager.bountyService.createBounty({
          title: bountyData.title,
          description: bountyData.description,
          rewardAmount: bountyData.rewardAmount,
        });

        // Return a simulated result for frontend compatibility
        return {
          success: true,
          txId: `contract_${Date.now()}`,
          contractAddress: contractManager.bountyService['contractAddress'],
          contractName: contractManager.bountyService['contractName'],
        };
      } catch (contractError) {
        console.warn('⚠️ Escrow contract failed, trying simple contract:', contractError);

        // Fallback to simple contract
        try {
          await contractManager.simpleBountyService.createBounty({
            title: bountyData.title,
            description: bountyData.description,
            amount: bountyData.rewardAmount,
          });

          return {
            success: true,
            txId: `simple_contract_${Date.now()}`,
            contractAddress: contractManager.simpleBountyService['contractAddress'],
            contractName: contractManager.simpleBountyService['contractName'],
            isSimpleContract: true,
          };
        } catch (simpleError) {
          console.error('❌ Both contracts failed:', simpleError);
          throw new Error('Failed to create bounty contract. Please ensure your wallet is connected and has sufficient funds.');
        }
      }

    } catch (error) {
      console.error('Error in useBountyContract:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const awardBounty = async (bountyId: number, recipient: string) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      await contractManager.bountyService.awardBounty({
        bountyId,
        recipient,
      });

      return {
        success: true,
        txId: `award_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error awarding bounty:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const cancelBounty = async (bountyId: number) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      await contractManager.bountyService.cancelBounty({
        bountyId,
      });

      return {
        success: true,
        txId: `cancel_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error cancelling bounty:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getBounty = async (bountyId: number) => {
    try {
      const bounty = await contractManager.bountyService.getBounty(bountyId);
      return bounty;
    } catch (error) {
      console.error('Error fetching bounty:', error);
      throw error;
    }
  };

  const getBountyCounter = async () => {
    try {
      const counter = await contractManager.bountyService.getBountyCounter();
      return counter;
    } catch (error) {
      console.error('Error fetching bounty counter:', error);
      throw error;
    }
  };

  return {
    createBounty,
    awardBounty,
    cancelBounty,
    getBounty,
    getBountyCounter,
    loading,
  };
}

export function useProjectContract() {
  const [loading, setLoading] = useState(false);
  const { selectedAddress } = useStacksWallet();

  const createProject = async (projectData: ProjectContractData) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      // Convert milestones to contract format
      const contractMilestones = projectData.milestones.map(milestone => ({
        title: milestone.title,
        description: milestone.description,
        amount: milestone.amount * 1000000, // Convert to microSTX
      }));

      await contractManager.projectService.createProject({
        title: projectData.title,
        description: projectData.description,
        milestones: contractMilestones,
      });

      return {
        success: true,
        txId: `project_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error in useProjectContract:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    createProject,
    loading,
  };
}

export function useGrantContract() {
  const [loading, setLoading] = useState(false);
  const { selectedAddress } = useStacksWallet();

  const createGrant = async (grantData: GrantContractData) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      await contractManager.grantService.createGrant({
        title: grantData.title,
        description: grantData.description,
        totalAmount: grantData.amount,
        category: grantData.organization || 'general',
      });

      return {
        success: true,
        txId: `grant_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error in useGrantContract:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    createGrant,
    loading,
  };
}

export function useParticipationContract() {
  const [loading, setLoading] = useState(false);
  const { selectedAddress } = useStacksWallet();

  const stakeForParticipation = async (participationData: ParticipationData) => {
    try {
      setLoading(true);

      if (!selectedAddress) {
        throw new Error('User address not available. Please connect your wallet.');
      }

      await contractManager.participateService.stakeForParticipation({
        amount: participationData.amount,
        duration: participationData.duration,
      });

      return {
        success: true,
        txId: `stake_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error in useParticipationContract:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    stakeForParticipation,
    loading,
  };
}

// Backward compatibility exports
export const useMilestoneContract = useProjectContract;
export const useParticipateContract = useParticipationContract;
