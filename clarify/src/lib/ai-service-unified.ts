import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';

// AI Provider Types
export type AIProvider = 'openai' | 'gemini' | 'claude';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// Stacks/Clarity specific prompts
const CLARITY_SYSTEM_PROMPT = `You are an expert Clarity smart contract developer for the Stacks blockchain.
You write secure, efficient, and well-documented Clarity smart contracts following these principles:

SECURITY BEST PRACTICES:
- Always implement proper access controls using tx-sender checks
- Validate all inputs and handle edge cases
- Use meaningful error codes and constants
- Implement proper overflow/underflow protection
- Follow principle of least privilege

CLARITY STANDARDS:
- Use descriptive function and variable names
- Follow SIP (Stacks Improvement Proposal) standards
- Implement proper trait interfaces when applicable
- Use appropriate data types (uint, int, principal, buff, etc.)
- Structure code with clear separation of concerns

CODE QUALITY:
- Include comprehensive comments explaining business logic
- Use consistent indentation and formatting
- Group related functions together
- Define constants at the top of the contract
- Use maps and data-vars appropriately

PERFORMANCE:
- Optimize for gas efficiency
- Use read-only functions when possible
- Minimize computational complexity
- Batch operations when beneficial

When generating contracts, always:
1. Start with clear contract documentation
2. Define error constants
3. Define data variables and maps
4. Implement core functionality with proper validation
5. Add utility/helper functions
6. Include comprehensive error handling`;

const TEST_GENERATION_PROMPT = `You are an expert at writing comprehensive tests for Clarity smart contracts using Clarinet SDK.
Generate thorough TypeScript test cases that:

1. Cover all public functions with multiple scenarios
2. Test edge cases and error conditions
3. Verify proper access controls
4. Test state changes and data persistence
5. Include integration test scenarios
6. Use proper Clarinet SDK patterns
7. Include setup and teardown when needed
8. Test both success and failure paths
9. Validate all returned values and state changes
10. Include performance considerations`;

class UnifiedAIService {
  private openaiClient?: OpenAI;
  private geminiClient?: GoogleGenerativeAI;
  private claudeClient?: Anthropic;

  constructor() {
    // Initialize clients based on available API keys
    this.initializeClients();
  }

  private initializeClients() {
    if (process.env.OPENAI_API_KEY) {
      this.openaiClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    if (process.env.GEMINI_API_KEY) {
      this.geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.claudeClient = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
  }

  // Determine the best available provider
  private getBestProvider(): AIProvider {
    if (this.openaiClient) return 'openai';
    if (this.claudeClient) return 'claude';
    if (this.geminiClient) return 'gemini';
    throw new Error('No AI provider configured. Please set OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY');
  }

  // Generate content using specified provider
  async generateContent(
    prompt: string, 
    systemPrompt: string = CLARITY_SYSTEM_PROMPT,
    config?: Partial<AIConfig>
  ): Promise<AIResponse> {
    const provider = config?.provider || this.getBestProvider();
    
    try {
      switch (provider) {
        case 'openai':
          return await this.generateWithOpenAI(prompt, systemPrompt, config?.model);
        case 'gemini':
          return await this.generateWithGemini(prompt, systemPrompt, config?.model);
        case 'claude':
          return await this.generateWithClaude(prompt, systemPrompt, config?.model);
        default:
          throw new Error(`Unsupported AI provider: ${provider}`);
      }
    } catch (error) {
      console.error(`Error with ${provider}:`, error);
      // Fallback to next available provider
      const fallbackProvider = this.getFallbackProvider(provider);
      if (fallbackProvider && fallbackProvider !== provider) {
        console.log(`Falling back to ${fallbackProvider}`);
        return this.generateContent(prompt, systemPrompt, { ...config, provider: fallbackProvider });
      }
      throw error;
    }
  }

  private getFallbackProvider(currentProvider: AIProvider): AIProvider | null {
    const providers: AIProvider[] = ['openai', 'claude', 'gemini'];
    const availableProviders = providers.filter(p => {
      if (p === 'openai') return this.openaiClient;
      if (p === 'claude') return this.claudeClient;
      if (p === 'gemini') return this.geminiClient;
      return false;
    });

    const currentIndex = availableProviders.indexOf(currentProvider);
    return availableProviders[currentIndex + 1] || null;
  }

  private async generateWithOpenAI(prompt: string, systemPrompt: string, model?: string): Promise<AIResponse> {
    if (!this.openaiClient) throw new Error('OpenAI client not initialized');

    const response = await this.openaiClient.chat.completions.create({
      model: model || 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      }
    };
  }

  private async generateWithGemini(prompt: string, systemPrompt: string, model?: string): Promise<AIResponse> {
    if (!this.geminiClient) throw new Error('Gemini client not initialized');

    const geminiModel = this.geminiClient.getGenerativeModel({ 
      model: model || 'gemini-pro',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4000,
      }
    });

    const fullPrompt = `${systemPrompt}\n\nUser Request: ${prompt}`;
    const result = await geminiModel.generateContent(fullPrompt);
    const response = result.response;

    return {
      content: response.text() || '',
      usage: {
        promptTokens: 0, // Gemini doesn't provide detailed token usage
        completionTokens: 0,
        totalTokens: 0,
      }
    };
  }

  private async generateWithClaude(prompt: string, systemPrompt: string, model?: string): Promise<AIResponse> {
    if (!this.claudeClient) throw new Error('Claude client not initialized');

    const response = await this.claudeClient.messages.create({
      model: model || 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      temperature: 0.7,
      system: systemPrompt,
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    const content = response.content
      .filter(c => c.type === 'text')
      .map(c => c.type === 'text' ? c.text : '')
      .join('');

    return {
      content,
      usage: {
        promptTokens: response.usage.input_tokens || 0,
        completionTokens: response.usage.output_tokens || 0,
        totalTokens: (response.usage.input_tokens || 0) + (response.usage.output_tokens || 0),
      }
    };
  }

  // High-level contract generation
  async generateContract(prompt: string, contractType?: string): Promise<string> {
    const enhancedPrompt = contractType 
      ? `Generate a ${contractType} smart contract with the following requirements: ${prompt}\n\nReturn ONLY the Clarity code without markdown formatting or explanations.`
      : `${prompt}\n\nReturn ONLY the Clarity code without markdown formatting or explanations.`;

    const response = await this.generateContent(enhancedPrompt);
    return this.extractClarityCode(response.content);
  }

  // Generate comprehensive test suite
  async generateTests(contractCode: string, contractName?: string): Promise<string> {
    const prompt = `Generate comprehensive TypeScript tests for this Clarity contract using Clarinet SDK:

CONTRACT NAME: ${contractName || 'test-contract'}

CONTRACT CODE:
${contractCode}

Requirements:
1. Use Clarinet SDK testing patterns
2. Test all public functions
3. Include edge cases and error scenarios
4. Test access controls and permissions
5. Verify state changes
6. Include setup and teardown
7. Use proper TypeScript types
8. Include descriptive test names

Return the complete TypeScript test file.`;

    const response = await this.generateContent(prompt, TEST_GENERATION_PROMPT);
    return response.content;
  }

  // Generate contract explanation
  async explainContract(contractCode: string): Promise<string> {
    const prompt = `Explain this Clarity smart contract in detail:

${contractCode}

Provide a comprehensive explanation including:
1. Contract purpose and use case
2. Main functions and their parameters
3. Data structures used
4. Security considerations
5. How to interact with the contract
6. Potential improvements`;

    const explainPrompt = `You are a Clarity smart contract expert who explains contracts clearly and comprehensively. 
    Provide detailed explanations that help developers understand both the technical implementation and business logic.`;

    const response = await this.generateContent(prompt, explainPrompt);
    return response.content;
  }

  // Improve contract based on suggestions
  async improveContract(contractCode: string, improvements: string): Promise<string> {
    const prompt = `Improve this Clarity contract based on the following requirements:

IMPROVEMENTS REQUESTED: ${improvements}

CURRENT CONTRACT:
${contractCode}

Apply the requested improvements while maintaining the existing functionality. Return ONLY the improved Clarity code.`;

    const response = await this.generateContent(prompt);
    return this.extractClarityCode(response.content);
  }

  // Generate UI components for contract interaction
  async generateUIComponents(contractCode: string, contractName: string): Promise<string> {
    const prompt = `Generate React components for interacting with this Clarity smart contract:

CONTRACT NAME: ${contractName}
CONTRACT CODE:
${contractCode}

Generate:
1. React hooks for each public function
2. Form components for function calls
3. TypeScript interfaces for all data types
4. Wallet integration using @stacks/connect-react
5. Error handling and loading states
6. Proper type safety

Return complete TypeScript/React code ready for use.`;

    const uiPrompt = `You are a React and Stacks expert who creates production-ready UI components for smart contract interaction.
    Use modern React patterns, proper TypeScript typing, and Stacks best practices.`;

    const response = await this.generateContent(prompt, uiPrompt);
    return response.content;
  }

  // Extract Clarity code from AI response
  private extractClarityCode(content: string): string {
    // Try to extract code from markdown blocks
    const codeBlockMatch = content.match(/```(?:clarity|clar)?\n?([\s\S]*?)```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    // If no code blocks, check if the content looks like Clarity code
    const lines = content.split('\n');
    const clarityIndicators = [
      '(define-',
      ';;',
      '(let',
      '(if',
      '(begin',
      '(asserts!',
      '(ok',
      '(err'
    ];

    const hasClarityCode = lines.some(line => 
      clarityIndicators.some(indicator => line.trim().startsWith(indicator))
    );

    return hasClarityCode ? content.trim() : content;
  }

  // Get available providers
  getAvailableProviders(): AIProvider[] {
    const providers: AIProvider[] = [];
    if (this.openaiClient) providers.push('openai');
    if (this.claudeClient) providers.push('claude');
    if (this.geminiClient) providers.push('gemini');
    return providers;
  }

  // Health check for providers
  async healthCheck(): Promise<Record<AIProvider, boolean>> {
    const results: Record<AIProvider, boolean> = {
      openai: false,
      gemini: false,
      claude: false
    };

    const testPrompt = 'Generate a simple "Hello World" function in Clarity.';

    // Test each provider
    for (const provider of this.getAvailableProviders()) {
      try {
        await this.generateContent(testPrompt, '', { provider });
        results[provider] = true;
      } catch (error) {
        console.warn(`Provider ${provider} health check failed:`, error);
        results[provider] = false;
      }
    }

    return results;
  }
}

// Export singleton instance
export const aiService = new UnifiedAIService();

// Export types and classes
export { UnifiedAIService };
export default aiService;
