import { useState } from 'react';
import { createProjectContract, ProjectData, ProjectMilestone } from '@/services/projectContract';
import { useStacksWallet } from '@/components/auth/swp';

export interface ProjectContractData {
  title: string;
  description: string;
  category: string;
  milestones: ProjectMilestone[];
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
      
      // Convert STX to microSTX for milestones
      const milestonesWithMicroSTX = projectData.milestones.map(milestone => ({
        ...milestone,
        amount: milestone.amount * 1000000 // Convert to microSTX
      }));
      
      const result = await createProjectContract({
        title: projectData.title,
        description: projectData.description,
        category: projectData.category,
        milestones: milestonesWithMicroSTX,
      }, selectedAddress);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create project contract');
      }

      return result;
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
