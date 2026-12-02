import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';

export type AIProvider = 'openai' | 'gemini' | 'claude';

export interface AIProviderConfig {
  name: AIProvider;
  apiKey: string | null;
  available: boolean;
  model: string;
  freeLimit: number;
}

export interface GenerateRequest {
  prompt: string;
  contractType?: string;
  features?: string[];
  testRequirements?: string[];
  generateUI?: boolean;
  generateNPX?: boolean;
}

export interface GenerateResponse {
  contract: string;
  tests: string[];
  documentation: string;
  uiComponents: string;
  deploymentScript: string;
  npmPackageConfig: string;
  projectStructure: Record<string, string>;
  provider: AIProvider;
  success: boolean;
  error?: string;
}

export class StackupAIService {
  private providers: Record<AIProvider, AIProviderConfig>;
  private clients: Record<AIProvider, any> = {};
  private preferredProvider: AIProvider;

  constructor() {
    this.providers = {
      openai: {
        name: 'openai',
        apiKey: process.env.OPENAI_API_KEY || null,
        available: !!process.env.OPENAI_API_KEY,
        model: 'gpt-4',
        freeLimit: 0 // Paid service
      },
      gemini: {
        name: 'gemini',
        apiKey: process.env.GEMINI_API_KEY || null,
        available: !!process.env.GEMINI_API_KEY,
        model: 'gemini-1.5-flash',
        freeLimit: 15 // 15 requests per minute on free tier
      },
      claude: {
        name: 'claude',
        apiKey: process.env.ANTHROPIC_API_KEY || null,
        available: !!process.env.ANTHROPIC_API_KEY,
        model: 'claude-3-haiku-20240307', // Cheaper model
        freeLimit: 5 // Limited free tier
      }
    };

    // Set preferred provider based on availability and env variable
    const defaultProvider = (process.env.NEXT_PUBLIC_DEFAULT_AI_PROVIDER as AIProvider) || 'gemini';
    this.preferredProvider = this.providers[defaultProvider]?.available ? defaultProvider : this.getFirstAvailableProvider();
    
    this.initializeClients();
  }

  private initializeClients() {
    // Initialize OpenAI client
    if (this.providers.openai.available) {
      this.clients.openai = new OpenAI({
        apiKey: this.providers.openai.apiKey!
      });
    }

    // Initialize Gemini client
    if (this.providers.gemini.available) {
      this.clients.gemini = new GoogleGenerativeAI(this.providers.gemini.apiKey!);
    }

    // Initialize Claude client
    if (this.providers.claude.available) {
      this.clients.claude = new Anthropic({
        apiKey: this.providers.claude.apiKey!
      });
    }
  }

  private getFirstAvailableProvider(): AIProvider {
    const availableProviders = Object.values(this.providers).filter(p => p.available);
    if (availableProviders.length === 0) {
      throw new Error('No AI providers available. Please configure at least one API key in your .env.local file.');
    }
    return availableProviders[0].name;
  }

  public getAvailableProviders(): AIProviderConfig[] {
    return Object.values(this.providers).filter(p => p.available);
  }

  public async generateCompleteProject(request: GenerateRequest): Promise<GenerateResponse> {
    const providers = [this.preferredProvider, ...Object.keys(this.providers).filter(p => p !== this.preferredProvider)] as AIProvider[];
    
    for (const provider of providers) {
      if (!this.providers[provider].available) continue;
      
      try {
        console.log(`Attempting generation with ${provider}...`);
        const response = await this.generateWithProvider(provider, request);
        return { ...response, provider, success: true };
      } catch (error) {
        console.error(`${provider} generation failed:`, error);
        if (provider === providers[providers.length - 1]) {
          // Last provider failed
          return {
            contract: '',
            tests: [],
            documentation: '',
            uiComponents: '',
            deploymentScript: '',
            npmPackageConfig: '',
            projectStructure: {},
            provider,
            success: false,
            error: `All AI providers failed. Last error: ${error}`
          };
        }
        continue;
      }
    }

    throw new Error('No AI providers available');
  }

  private async generateWithProvider(provider: AIProvider, request: GenerateRequest): Promise<Omit<GenerateResponse, 'provider' | 'success'>> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    let response: string;

    switch (provider) {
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
        throw new Error(`Unsupported provider: ${provider}`);
    }

    return this.parseResponse(response, request);
  }

  private async generateWithOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
    const completion = await this.clients.openai.chat.completions.create({
      model: this.providers.openai.model,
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
    const model = this.clients.gemini.getGenerativeModel({ 
      model: this.providers.gemini.model,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4000,
      }
    });
    
    const combinedPrompt = `${systemPrompt}\n\nUser Request: ${userPrompt}`;
    const result = await model.generateContent(combinedPrompt);
    const response = await result.response;
    return response.text();
  }

  private async generateWithClaude(systemPrompt: string, userPrompt: string): Promise<string> {
    const message = await this.clients.claude.messages.create({
      model: this.providers.claude.model,
      max_tokens: 4000,
      temperature: 0.7,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  }

  private buildSystemPrompt(request: GenerateRequest): string {
    return `You are StackUp AI, an expert Clarity smart contract developer for the Stacks blockchain. You help developers create complete, production-ready smart contract projects with all necessary components.

Your response must be a valid JSON object with the following structure:
{
  "contract": "// Complete Clarity smart contract code with proper error handling and documentation",
  "tests": [
    "// Comprehensive test file using Clarinet SDK - test all functions and edge cases",
    "// Additional test files if needed"
  ],
  "documentation": "# Complete project documentation in markdown format with usage examples",
  "uiComponents": "// Complete React component with Stacks wallet integration and modern UI",
  "deploymentScript": "// Complete deployment script with configuration for testnet and mainnet",
  "npmPackageConfig": "// Complete package.json for NPX distribution with all dependencies",
  "projectStructure": {
    "README.md": "// Complete README with setup and usage instructions",
    "src/contract.clar": "// The main contract file",
    "tests/contract.test.ts": "// Test file",
    "components/ContractUI.tsx": "// React component",
    "scripts/deploy.ts": "// Deployment script",
    "package.json": "// NPX package configuration"
  }
}

Requirements:
1. Generate secure, efficient Clarity smart contracts following best practices
2. Include comprehensive error handling with descriptive error codes
3. Create thorough test suites covering all functions and edge cases using Clarinet SDK
4. Build modern React UI components with Stacks wallet integration (@stacks/connect-react)
5. Provide complete deployment scripts for both testnet and mainnet
6. Create NPX-compatible packages that users can install with a single command
7. Include responsive, professional UI design with Tailwind CSS
8. Add proper TypeScript types and interfaces
9. Follow Stacks/Clarity security best practices
10. Generate production-ready, maintainable code

The final project should be immediately usable and deployable, allowing users to run 'npx create-stackup-[project-name]' to get a complete working Stacks dApp.`;
  }

  private buildUserPrompt(request: GenerateRequest): string {
    let prompt = `Create a complete Stacks smart contract project with the following specifications:\n\n`;
    prompt += `**Project Description:** ${request.prompt}\n\n`;
    
    if (request.contractType) {
      prompt += `**Contract Type:** ${request.contractType}\n\n`;
    }
    
    if (request.features && request.features.length > 0) {
      prompt += `**Required Features:**\n${request.features.map(f => `- ${f}`).join('\n')}\n\n`;
    }
    
    if (request.testRequirements && request.testRequirements.length > 0) {
      prompt += `**Testing Requirements:**\n${request.testRequirements.map(t => `- ${t}`).join('\n')}\n\n`;
    }

    prompt += `**Project Requirements:**\n`;
    prompt += `1. Secure Clarity smart contract with proper access controls\n`;
    prompt += `2. Comprehensive test suite using Clarinet SDK\n`;
    prompt += `3. React UI with Stacks wallet integration\n`;
    prompt += `4. Deployment configuration for testnet and mainnet\n`;
    prompt += `5. NPX package for easy distribution\n`;
    prompt += `6. Complete documentation and setup instructions\n`;
    prompt += `7. Modern, responsive UI design\n`;
    prompt += `8. Error handling and user feedback\n`;
    prompt += `9. Production-ready code structure\n`;
    prompt += `10. All necessary dependencies and configuration files\n\n`;

    if (request.generateNPX) {
      prompt += `**NPX Distribution:** Generate a complete NPX package that users can install with:\n`;
      prompt += `\`npx create-stackup-[project-name] my-project\`\n\n`;
    }

    prompt += `Please provide a complete, working project that follows all Stacks best practices and is ready for immediate use and deployment.`;
    
    return prompt;
  }

  private parseResponse(response: string, request: GenerateRequest): Omit<GenerateResponse, 'provider' | 'success'> {
    try {
      // First try to parse as JSON
      let parsed: any;
      
      // Try to extract JSON from code blocks
      const jsonMatch = response.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1]);
      } else {
        // Try to find JSON object in the response
        const objectMatch = response.match(/\{[\s\S]*\}/);
        if (objectMatch) {
          parsed = JSON.parse(objectMatch[0]);
        } else {
          throw new Error('No valid JSON found in response');
        }
      }

      return {
        contract: parsed.contract || '',
        tests: Array.isArray(parsed.tests) ? parsed.tests : [parsed.tests || ''],
        documentation: parsed.documentation || '',
        uiComponents: parsed.uiComponents || '',
        deploymentScript: parsed.deploymentScript || '',
        npmPackageConfig: parsed.npmPackageConfig || this.generateDefaultPackageJson(request.prompt),
        projectStructure: parsed.projectStructure || this.generateDefaultProjectStructure(parsed)
      };
    } catch (error) {
      console.error('Failed to parse AI response as JSON, falling back to section extraction:', error);
      return this.extractSectionsFromText(response, request);
    }
  }

  private extractSectionsFromText(response: string, request: GenerateRequest): Omit<GenerateResponse, 'provider' | 'success'> {
    const sections = {
      contract: '',
      tests: [''],
      documentation: '',
      uiComponents: '',
      deploymentScript: '',
      npmPackageConfig: this.generateDefaultPackageJson(request.prompt),
      projectStructure: {}
    };

    // Extract Clarity contract
    const clarityMatch = response.match(/```clarity\n([\s\S]*?)\n```/);
    if (clarityMatch) {
      sections.contract = clarityMatch[1].trim();
    }

    // Extract React/TypeScript components
    const reactMatch = response.match(/```(?:tsx|jsx|typescript|javascript)\n([\s\S]*?)\n```/);
    if (reactMatch) {
      sections.uiComponents = reactMatch[1].trim();
    }

    // Extract tests
    const testMatch = response.match(/```(?:typescript|ts|javascript|js)\n([\s\S]*test[\s\S]*?)\n```/);
    if (testMatch) {
      sections.tests = [testMatch[1].trim()];
    }

    // Generate project structure from extracted content
    sections.projectStructure = this.generateDefaultProjectStructure(sections);

    return sections;
  }

  private generateDefaultPackageJson(projectName: string): string {
    const cleanName = projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-');
    
    return JSON.stringify({
      name: `stackup-${cleanName}`,
      version: "1.0.0",
      description: `AI-generated Stacks smart contract: ${projectName}`,
      main: "index.js",
      bin: {
        [`create-stackup-${cleanName}`]: "./bin/create-project.js"
      },
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        test: "clarinet test",
        deploy: "clarinet deploy --testnet",
        "deploy:mainnet": "clarinet deploy --mainnet"
      },
      dependencies: {
        "@stacks/connect": "^8.2.0",
        "@stacks/connect-react": "^23.1.0",
        "@stacks/network": "^7.2.0",
        "@stacks/transactions": "^7.2.0",
        "@hirosystems/clarinet-sdk": "^3.5.0",
        "next": "15.5.2",
        "react": "19.1.0",
        "react-dom": "19.1.0",
        "typescript": "^5.0.0",
        "tailwindcss": "^4.0.0",
        "lucide-react": "^0.542.0"
      },
      devDependencies: {
        "@types/react": "^19",
        "@types/node": "^20",
        "@types/react-dom": "^19"
      },
      keywords: ["stacks", "clarity", "blockchain", "smart-contract", "web3", "stackup"],
      author: "StackUp Platform",
      license: "MIT"
    }, null, 2);
  }

  private generateDefaultProjectStructure(content: any): Record<string, string> {
    return {
      "README.md": "# StackUp Generated Project\n\nThis project was generated using StackUp AI platform.",
      "src/contract.clar": content.contract || "",
      "tests/contract.test.ts": Array.isArray(content.tests) ? content.tests[0] || "" : content.tests || "",
      "components/ContractUI.tsx": content.uiComponents || "",
      "scripts/deploy.ts": content.deploymentScript || "",
      "package.json": content.npmPackageConfig || this.generateDefaultPackageJson("generated-project")
    };
  }

  // Public method to test connection
  public async testConnection(): Promise<{ provider: AIProvider; success: boolean; error?: string }> {
    try {
      const testRequest: GenerateRequest = {
        prompt: "Create a simple counter contract that can increment and decrement a value"
      };
      
      const response = await this.generateCompleteProject(testRequest);
      return {
        provider: response.provider,
        success: response.success,
        error: response.error
      };
    } catch (error) {
      return {
        provider: this.preferredProvider,
        success: false,
        error: String(error)
      };
    }
  }

  // Method to switch preferred provider
  public setPreferredProvider(provider: AIProvider): boolean {
    if (this.providers[provider]?.available) {
      this.preferredProvider = provider;
      return true;
    }
    return false;
  }

  // Get current provider info
  public getProviderInfo(): { preferred: AIProvider; available: AIProvider[]; configured: AIProviderConfig[] } {
    return {
      preferred: this.preferredProvider,
      available: Object.keys(this.providers).filter(p => this.providers[p as AIProvider].available) as AIProvider[],
      configured: Object.values(this.providers)
    };
  }
}

// Singleton instance
let stackupAI: StackupAIService | null = null;

export function getStackupAI(): StackupAIService {
  if (!stackupAI) {
    stackupAI = new StackupAIService();
  }
  return stackupAI;
}

// Legacy exports for compatibility
export async function generateContract(prompt: string, contractType?: string): Promise<string> {
  const ai = getStackupAI();
  const response = await ai.generateCompleteProject({ prompt, contractType });
  return response.contract;
}

export async function generateTests(contractCode: string): Promise<string> {
  const ai = getStackupAI();
  const response = await ai.generateCompleteProject({ 
    prompt: `Generate comprehensive tests for this contract: ${contractCode}` 
  });
  return response.tests[0] || '';
}

export async function explainContract(contractCode: string): Promise<string> {
  const ai = getStackupAI();
  const response = await ai.generateCompleteProject({ 
    prompt: `Explain this contract in detail: ${contractCode}` 
  });
  return response.documentation;
}
