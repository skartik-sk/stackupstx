import {
  AnchorMode,
  fetchCallReadOnlyFunction,
  cvToValue,
  Cl,
  PostConditionMode,
  standardPrincipalCV,
  uintCV,
  stringAsciiCV,
  stringUtf8CV,
  principalCV,
} from '@stacks/transactions';
import { STACKS_TESTNET, STACKS_MAINNET } from '@stacks/network';
import { openContractCall } from '@stacks/connect';

// Contract addresses and names from your environment
const BOUNTY_CONTRACT = process.env.NEXT_PUBLIC_BOUNTY_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.stackup-bounty-escrow';
const SIMPLE_BOUNTY_CONTRACT = process.env.NEXT_PUBLIC_SIMPLE_BOUNTY_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.simple-bounty';
const GRANT_CONTRACT = process.env.NEXT_PUBLIC_GRANT_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.stackup-grant-escrow';
const PROJECT_CONTRACT = process.env.NEXT_PUBLIC_PROJECT_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.stackup-project-escrow';
const PARTICIPATE_CONTRACT = process.env.NEXT_PUBLIC_PARTICIPATE_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.stackup-participation-manager';

// Mock contract responses for development/testing
const createMockResponse = (functionName: string) => {
  return {
    txId: `mock_${functionName}_${Date.now()}`,
    contractAddress: 'mock-contract',
    contractName: 'mock-contract',
    success: true,
    isMock: true
  };
};

// Network configuration
const network = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet' 
  ? STACKS_MAINNET 
  : STACKS_TESTNET;

const networkName = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet' ? 'mainnet' : 'testnet';

// Parse contract identifier
function parseContractId(contractId: string) {
  const [address, name] = contractId.split('.');
  return { address, name };
}

// Wait for transaction confirmation
export async function waitForConfirmation(txId: string, maxAttempts = 30): Promise<any> {
  let attempts = 0;
  const apiUrl = networkName === 'mainnet' 
    ? 'https://api.hiro.so' 
    : 'https://api.testnet.hiro.so';
  
  while (attempts < maxAttempts) {
    try {
      const response = await fetch(`${apiUrl}/extended/v1/tx/${txId}`);
      const txInfo = await response.json();
      
      if (txInfo.tx_status === 'success' || txInfo.tx_status === 'abort_by_response') {
        return txInfo;
      }
      
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      attempts++;
    } catch (error) {
      console.error('Error checking transaction:', error);
      await new Promise(resolve => setTimeout(resolve, 10000));
      attempts++;
    }
  }
  
  throw new Error('Transaction confirmation timeout');
}

// Contract service for bounties
export class BountyContractService {
  private static instance: BountyContractService;
  private contractAddress: string;
  private contractName: string;

  constructor() {
    const { address, name } = parseContractId(BOUNTY_CONTRACT);
    this.contractAddress = address;
    this.contractName = name;
  }

  static getInstance(): BountyContractService {
    if (!BountyContractService.instance) {
      BountyContractService.instance = new BountyContractService();
    }
    return BountyContractService.instance;
  }

  // Create a new bounty using Stacks Connect
  async createBounty({
    title,
    description,
    rewardAmount,
  }: {
    title: string;
    description: string;
    rewardAmount: number;
  }) {
    try {
      // For development/testing, return mock response if contracts aren't deployed
      if (process.env.NODE_ENV === 'development') {
        console.log('🎯 Using mock bounty contract for development');
        return createMockResponse('create-bounty');
      }

      // Convert amount to microSTX (1 STX = 1,000,000 microSTX)
      const amountInMicroSTX = rewardAmount * 1000000;

      const functionArgs = [
        stringAsciiCV(title),
        stringAsciiCV(description),
        uintCV(amountInMicroSTX),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'create-bounty',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          console.log('Bounty creation transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error creating bounty:', error);
      // Fallback to mock response for better UX
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Falling back to mock response due to contract error');
        return createMockResponse('create-bounty');
      }
      throw error;
    }
  }

  // Award bounty to a recipient
  async awardBounty({
    bountyId,
    recipient,
  }: {
    bountyId: number;
    recipient: string;
  }) {
    try {
      // For development/testing, return mock response
      if (process.env.NODE_ENV === 'development') {
        console.log('🎯 Using mock award bounty for development');
        return createMockResponse('award-bounty');
      }

      const functionArgs = [
        uintCV(bountyId),
        standardPrincipalCV(recipient),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'award-bounty',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Bounty award transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error awarding bounty:', error);
      // Fallback to mock response for better UX
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Falling back to mock response due to contract error');
        return createMockResponse('award-bounty');
      }
      throw error;
    }
  }

  // Cancel bounty and refund creator
  async cancelBounty({
    bountyId,
  }: {
    bountyId: number;
  }) {
    try {
      const functionArgs = [uintCV(bountyId)];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'cancel-bounty',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Bounty cancellation transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error cancelling bounty:', error);
      throw error;
    }
  }

  // Read-only functions
  async getBounty(bountyId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-bounty',
        functionArgs: [uintCV(bountyId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching bounty:', error);
      throw error;
    }
  }

  async getBountyFunds(bountyId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-bounty-funds',
        functionArgs: [uintCV(bountyId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching bounty funds:', error);
      throw error;
    }
  }

  async getBountyCounter(): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-bounty-counter',
        functionArgs: [],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching bounty counter:', error);
      throw error;
    }
  }

  async getContractBalance(): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-contract-balance',
        functionArgs: [],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching contract balance:', error);
      throw error;
    }
  }
}

// Contract service for simple bounty (testing contract)
export class SimpleBountyContractService {
  private static instance: SimpleBountyContractService;
  private contractAddress: string;
  private contractName: string;

  constructor() {
    const { address, name } = parseContractId(
      process.env.NEXT_PUBLIC_SIMPLE_BOUNTY_CONTRACT || 'ST2Z0SKWX6JEAGAB51330CH4NB2RHDBVZME3DC18W.simple-bounty'
    );
    this.contractAddress = address;
    this.contractName = name;
  }

  static getInstance(): SimpleBountyContractService {
    if (!SimpleBountyContractService.instance) {
      SimpleBountyContractService.instance = new SimpleBountyContractService();
    }
    return SimpleBountyContractService.instance;
  }

  // Create a simple bounty (without escrow)
  async createBounty({
    title,
    description,
    amount,
  }: {
    title: string;
    description: string;
    amount: number;
  }) {
    try {
      // Convert amount to microSTX (1 STX = 1,000,000 microSTX)
      const amountInMicroSTX = amount * 1000000;

      const functionArgs = [
        stringAsciiCV(title),
        stringAsciiCV(description),
        uintCV(amountInMicroSTX),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'create-bounty',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          console.log('Simple bounty creation transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error creating simple bounty:', error);
      throw error;
    }
  }

  // Award simple bounty
  async awardBounty({
    bountyId,
    recipient,
  }: {
    bountyId: number;
    recipient: string;
  }) {
    try {
      const functionArgs = [
        uintCV(bountyId),
        standardPrincipalCV(recipient),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'award-bounty',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Simple bounty award transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error awarding simple bounty:', error);
      throw error;
    }
  }

  // Read-only functions
  async getBounty(bountyId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-bounty',
        functionArgs: [uintCV(bountyId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching simple bounty:', error);
      throw error;
    }
  }

  async getBountyCounter(): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-bounty-counter',
        functionArgs: [],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching simple bounty counter:', error);
      throw error;
    }
  }
}

// Contract service for grants
export class GrantContractService {
  private static instance: GrantContractService;
  private contractAddress: string;
  private contractName: string;

  constructor() {
    const { address, name } = parseContractId(GRANT_CONTRACT);
    this.contractAddress = address;
    this.contractName = name;
  }

  static getInstance(): GrantContractService {
    if (!GrantContractService.instance) {
      GrantContractService.instance = new GrantContractService();
    }
    return GrantContractService.instance;
  }

  // Create a new grant using Stacks Connect
  async createGrant({
    title,
    description,
    totalAmount,
    deadline,
    category,
  }: {
    title: string;
    description: string;
    totalAmount: number;
    deadline?: number;
    category: string;
  }) {
    try {
      // Convert amount to microSTX
      const amountInMicroSTX = totalAmount * 1000000;

      const functionArgs = [
        stringAsciiCV(title),
        stringAsciiCV(description),
        uintCV(amountInMicroSTX),
        ...(deadline ? [uintCV(deadline)] : []),
        stringAsciiCV(category),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'create-grant',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          console.log('Grant creation transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error creating grant:', error);
      throw error;
    }
  }

  // Select recipient for grant
  async selectRecipient({
    grantId,
    recipientAddress,
  }: {
    grantId: number;
    recipientAddress: string;
  }) {
    try {
      const functionArgs = [
        uintCV(grantId),
        standardPrincipalCV(recipientAddress),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'select-recipient',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Recipient selection transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error selecting recipient:', error);
      throw error;
    }
  }

  // Approve grant completion
  async approveCompletion({
    grantId,
  }: {
    grantId: number;
  }) {
    try {
      const functionArgs = [uintCV(grantId)];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'approve-completion',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Completion approval transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error approving completion:', error);
      throw error;
    }
  }

  // Read-only functions
  async getGrant(grantId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-grant',
        functionArgs: [uintCV(grantId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching grant:', error);
      throw error;
    }
  }
}

// Contract service for projects
export class ProjectContractService {
  private static instance: ProjectContractService;
  private contractAddress: string;
  private contractName: string;

  constructor() {
    const { address, name } = parseContractId(PROJECT_CONTRACT);
    this.contractAddress = address;
    this.contractName = name;
  }

  static getInstance(): ProjectContractService {
    if (!ProjectContractService.instance) {
      ProjectContractService.instance = new ProjectContractService();
    }
    return ProjectContractService.instance;
  }

  // Create a new project with milestones
  async createProject({
    title,
    description,
    milestones,
  }: {
    title: string;
    description: string;
    milestones: Array<{
      title: string;
      description: string;
      amount: number;
      deadline?: number;
    }>;
  }) {
    try {
      const milestoneArgs = milestones.map(milestone =>
        Cl.tuple({
          title: Cl.stringAscii(milestone.title),
          description: Cl.stringAscii(milestone.description),
          amount: Cl.uint(milestone.amount * 1000000), // Convert to microSTX
          ...(milestone.deadline ? { deadline: Cl.uint(milestone.deadline) } : {}),
        })
      );

      const functionArgs = [
        stringAsciiCV(title),
        stringAsciiCV(description),
        Cl.list(milestoneArgs),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'create-project',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Deny,
        onFinish: (data: any) => {
          console.log('Project creation transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error creating project:', error);
      throw error;
    }
  }

  // Select developer for project
  async selectDeveloper({
    projectId,
    developerAddress,
  }: {
    projectId: number;
    developerAddress: string;
  }) {
    try {
      const functionArgs = [
        uintCV(projectId),
        standardPrincipalCV(developerAddress),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'select-developer',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Developer selection transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error selecting developer:', error);
      throw error;
    }
  }

  // Approve milestone completion
  async approveMilestone({
    projectId,
    milestoneIndex,
  }: {
    projectId: number;
    milestoneIndex: number;
  }) {
    try {
      const functionArgs = [
        uintCV(projectId),
        uintCV(milestoneIndex),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'approve-milestone',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Milestone approval transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error approving milestone:', error);
      throw error;
    }
  }

  // Read-only functions
  async getProject(projectId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-project',
        functionArgs: [uintCV(projectId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching project:', error);
      throw error;
    }
  }

  async getProjectMilestones(projectId: number): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-milestones',
        functionArgs: [uintCV(projectId)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching milestones:', error);
      throw error;
    }
  }
}

// Contract service for participation/staking
export class ParticipateContractService {
  private static instance: ParticipateContractService;
  private contractAddress: string;
  private contractName: string;

  constructor() {
    const { address, name } = parseContractId(PARTICIPATE_CONTRACT);
    this.contractAddress = address;
    this.contractName = name;
  }

  static getInstance(): ParticipateContractService {
    if (!ParticipateContractService.instance) {
      ParticipateContractService.instance = new ParticipateContractService();
    }
    return ParticipateContractService.instance;
  }

  // Stake STX for participation
  async stakeForParticipation({
    amount,
    duration,
  }: {
    amount: number;
    duration: number; // in blocks
  }) {
    try {
      const functionArgs = [
        uintCV(amount),
        uintCV(duration),
      ];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'stake-for-participation',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Staking transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error staking for participation:', error);
      throw error;
    }
  }

  // Unstake STX
  async unstake({
    stakeId,
  }: {
    stakeId: number;
  }) {
    try {
      const functionArgs = [uintCV(stakeId)];

      const options = {
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'unstake',
        functionArgs,
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log('Unstaking transaction:', data);
          return data;
        },
        onCancel: () => {
          throw new Error('User cancelled transaction');
        },
      };

      return await openContractCall(options);
    } catch (error) {
      console.error('Error unstaking:', error);
      throw error;
    }
  }

  // Read-only functions
  async getUserStake(userAddress: string): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-user-stake',
        functionArgs: [standardPrincipalCV(userAddress)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching user stake:', error);
      throw error;
    }
  }

  async getStakeRewards(userAddress: string): Promise<any> {
    try {
      const response = await fetchCallReadOnlyFunction({
        contractAddress: this.contractAddress,
        contractName: this.contractName,
        functionName: 'get-rewards',
        functionArgs: [standardPrincipalCV(userAddress)],
        senderAddress: this.contractAddress,
        network,
      });

      return cvToValue(response);
    } catch (error) {
      console.error('Error fetching rewards:', error);
      throw error;
    }
  }
}

export class ContractManager {
  private static instance: ContractManager;

  public bountyService: BountyContractService;
  public simpleBountyService: SimpleBountyContractService;
  public grantService: GrantContractService;
  public projectService: ProjectContractService;
  public participateService: ParticipateContractService;

  constructor() {
    this.bountyService = BountyContractService.getInstance();
    this.simpleBountyService = SimpleBountyContractService.getInstance();
    this.grantService = GrantContractService.getInstance();
    this.projectService = ProjectContractService.getInstance();
    this.participateService = ParticipateContractService.getInstance();
  }

  static getInstance(): ContractManager {
    if (!ContractManager.instance) {
      ContractManager.instance = new ContractManager();
    }
    return ContractManager.instance;
  }
}

// Export singleton instance for easy access
export const contractManager = ContractManager.getInstance();
