import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';

export type AIProvider = 'openai' | 'gemini' | 'claude';

export interface AIServiceConfig {
  provider: AIProvider;
  apiKey: string;
}

export interface GenerateCodeRequest {
  prompt: string;
  contractType?: string;
  features?: string[];
  testRequirements?: string[];
}

export interface GenerateCodeResponse {
  contract: string;
  tests: string[];
  documentation: string;
  uiComponents: string;
  deploymentScript: string;
  npmPackageJson: string;
}

export class AIService {
  private openaiClient?: OpenAI;
  private geminiClient?: GoogleGenerativeAI;
  private claudeClient?: Anthropic;
  private currentProvider: AIProvider;

  constructor(config: AIServiceConfig) {
    this.currentProvider = config.provider;
    this.initializeClient(config);
  }

  private initializeClient(config: AIServiceConfig) {
    switch (config.provider) {
      case 'openai':
        this.openaiClient = new OpenAI({ apiKey: config.apiKey });
        break;
      case 'gemini':
        this.geminiClient = new GoogleGenerativeAI(config.apiKey);
        break;
      case 'claude':
        this.claudeClient = new Anthropic({ apiKey: config.apiKey });
        break;
      default:
        throw new Error(`Unsupported AI provider: ${config.provider}`);
    }
  }

  async generateContract(request: GenerateCodeRequest): Promise<GenerateCodeResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(request);

    let response: string;

    try {
      switch (this.currentProvider) {
        case 'openai':
          response = await this.generateWithOpenAI(systemPrompt, userPrompt);
          break;
        case 'gemini':
          response = await this.generateWithGemini(systemPrompt, userPrompt);
          break;
        case 'claude':
          response = await this.generateWithClaude(systemPrompt, userPrompt);
          break;
        default:
          throw new Error(`Unsupported provider: ${this.currentProvider}`);
      }

      return this.parseResponse(response);
    } catch (error) {
      console.error('AI generation failed:', error);
      throw new Error(`Failed to generate code with ${this.currentProvider}: ${error}`);
    }
  }

  private async generateWithOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.openaiClient) throw new Error('OpenAI client not initialized');
    
    const completion = await this.openaiClient.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    return completion.choices[0]?.message?.content || '';
  }

  private async generateWithGemini(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.geminiClient) throw new Error('Gemini client not initialized');
    
    const model = this.geminiClient.getGenerativeModel({ model: 'gemini-pro' });
    const combinedPrompt = `${systemPrompt}\n\nUser Request: ${userPrompt}`;
    
    const result = await model.generateContent(combinedPrompt);
    const response = await result.response;
    return response.text();
  }

  private async generateWithClaude(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.claudeClient) throw new Error('Claude client not initialized');
    
    const message = await this.claudeClient.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  }

  private buildSystemPrompt(): string {
    return `You are an expert Clarity smart contract developer for the Stacks blockchain. You help developers create secure, efficient, and well-tested smart contracts with complete project setup.

Your response must be in the following JSON format:
{
  "contract": "// Complete Clarity smart contract code",
  "tests": [
    "// Test file 1 content using Clarinet SDK",
    "// Test file 2 content (if needed)"
  ],
  "documentation": "# Complete documentation in markdown",
  "uiComponents": "// React component code for interacting with the contract with wallet integration",
  "deploymentScript": "// Deployment and configuration script",
  "npmPackageJson": "// Complete package.json for NPX distribution"
}

Guidelines:
1. Use proper Clarity syntax and best practices
2. Include comprehensive error handling
3. Add detailed comments explaining the logic
4. Generate thorough unit tests covering all functions using Clarinet SDK
5. Create user-friendly React components with Stacks wallet integration
6. Include deployment instructions and configuration
7. Follow Stacks/Clarity security best practices
8. Use appropriate data structures (maps, variables, etc.)
9. Implement proper access controls when needed
10. Generate production-ready code
11. Create NPX-compatible package with all dependencies
12. Include wallet connection and transaction handling
13. Add responsive UI with modern design`;
  }

  private buildUserPrompt(request: GenerateCodeRequest): string {
    let prompt = `Create a complete Clarity smart contract project based on the following requirements:\n\n`;
    prompt += `Description: ${request.prompt}\n\n`;
    
    if (request.contractType) {
      prompt += `Contract Type: ${request.contractType}\n`;
    }
    
    if (request.features && request.features.length > 0) {
      prompt += `Required Features:\n${request.features.map(f => `- ${f}`).join('\n')}\n\n`;
    }
    
    if (request.testRequirements && request.testRequirements.length > 0) {
      prompt += `Testing Requirements:\n${request.testRequirements.map(t => `- ${t}`).join('\n')}\n\n`;
    }
    
    prompt += `Please generate a complete project including:
1. A secure Clarity smart contract with proper error handling
2. Comprehensive test suite using Clarinet SDK
3. Detailed documentation with usage examples
4. React UI components with Stacks wallet integration (@stacks/connect)
5. Deployment script and configuration for Stacks testnet/mainnet
6. NPX-compatible package.json for easy distribution
7. All necessary dependencies and setup instructions

The project should be ready for immediate use and distribution via NPX, allowing users to run a single command to get a complete working Stacks dApp with the generated contract functionality.`;
    
    return prompt;
  }

  private parseResponse(response: string): GenerateCodeResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          contract: parsed.contract || '',
          tests: Array.isArray(parsed.tests) ? parsed.tests : [parsed.tests || ''],
          documentation: parsed.documentation || '',
          uiComponents: parsed.uiComponents || '',
          deploymentScript: parsed.deploymentScript || '',
          npmPackageJson: parsed.npmPackageJson || this.generateDefaultPackageJson()
        };
      }
      
      // Fallback: try to parse different sections
      return this.extractSections(response);
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return this.extractSections(response);
    }
  }

  private extractSections(response: string): GenerateCodeResponse {
    const sections = {
      contract: '',
      tests: [''],
      documentation: '',
      uiComponents: '',
      deploymentScript: '',
      npmPackageJson: this.generateDefaultPackageJson()
    };

    // Extract contract code
    const contractMatch = response.match(/```clarity\n([\s\S]*?)\n```/);
    if (contractMatch) {
      sections.contract = contractMatch[1];
    }

    // Extract React components
    const reactMatch = response.match(/```(?:jsx|tsx|javascript|typescript)\n([\s\S]*?)\n```/);
    if (reactMatch) {
      sections.uiComponents = reactMatch[1];
    }

    // Extract documentation
    const docMatch = response.match(/(?:^|\n)#{1,2}\s+Documentation[\s\S]*?(?=\n#{1,2}\s+|$)/);
    if (docMatch) {
      sections.documentation = docMatch[0];
    }

    // If no specific sections found, put everything in contract
    if (!sections.contract && !sections.uiComponents) {
      sections.contract = response;
    }

    return sections;
  }

  private generateDefaultPackageJson(): string {
    return JSON.stringify({
      name: "stackup-generated-dapp",
      version: "1.0.0",
      description: "Generated Stacks dApp with Clarity smart contract",
      main: "index.js",
      bin: {
        "create-stackup-dapp": "./bin/create-dapp.js"
      },
      scripts: {
        "dev": "next dev",
        "build": "next build",
        "start": "next start",
        "deploy": "clarinet deploy",
        "test": "clarinet test"
      },
      dependencies: {
        "@stacks/connect": "^8.2.0",
        "@stacks/connect-react": "^23.1.0",
        "@stacks/network": "^7.2.0",
        "@stacks/transactions": "^7.2.0",
        "@hirosystems/clarinet-sdk": "^3.5.0",
        "next": "15.5.2",
        "react": "^18.0.0",
        "react-dom": "^18.0.0",
        "typescript": "^5.0.0"
      },
      devDependencies: {
        "@types/react": "^18.0.0",
        "@types/node": "^20.0.0",
        "tailwindcss": "^3.0.0"
      },
      keywords: ["stacks", "clarity", "blockchain", "smart-contract", "web3"],
      author: "StackUp Platform",
      license: "MIT"
    }, null, 2);
  }

  // Method to test AI connection
  async testConnection(): Promise<boolean> {
    try {
      const testRequest: GenerateCodeRequest = {
        prompt: "Create a simple 'Hello World' contract that stores and retrieves a greeting message"
      };
      
      await this.generateContract(testRequest);
      return true;
    } catch (error) {
      console.error('AI connection test failed:', error);
      return false;
    }
  }

  // Method to switch providers
  async switchProvider(config: AIServiceConfig): Promise<void> {
    this.currentProvider = config.provider;
    this.initializeClient(config);
  }

  // Method to get current provider
  getCurrentProvider(): AIProvider {
    return this.currentProvider;
  }
}

// Legacy function exports for backward compatibility
export async function generateContract(prompt: string, contractType?: string): Promise<string> {
  // Use OpenAI as default for legacy calls
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key not configured');
  
  const service = new AIService({ provider: 'openai', apiKey });
  const response = await service.generateContract({ prompt, contractType });
  return response.contract;
}

export async function generateTests(contractCode: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key not configured');
  
  const service = new AIService({ provider: 'openai', apiKey });
  const response = await service.generateContract({ 
    prompt: `Generate comprehensive tests for this contract: ${contractCode}` 
  });
  return response.tests[0] || '';
}

export async function explainContract(contractCode: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key not configured');
  
  const service = new AIService({ provider: 'openai', apiKey });
  const response = await service.generateContract({ 
    prompt: `Explain this contract in detail: ${contractCode}` 
  });
  return response.documentation;
}

export async function improveContract(contractCode: string, improvements: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key not configured');
  
  const service = new AIService({ provider: 'openai', apiKey });
  const response = await service.generateContract({ 
    prompt: `Improve this contract based on these requirements: ${improvements}\n\nOriginal contract: ${contractCode}` 
  });
  return response.contract;
}
