import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const CLARITY_SYSTEM_PROMPT = `You are an expert Clarity smart contract developer for the Stacks blockchain. 
You write secure, efficient, and well-documented Clarity smart contracts.
Always follow Clarity best practices:
- Use descriptive function and variable names
- Include comprehensive error handling
- Add detailed comments
- Follow SIP standards when applicable
- Implement proper access controls
- Use appropriate data types
- Optimize for gas efficiency

When generating contracts:
1. Always start with clear contract documentation
2. Define data variables and maps appropriately
3. Implement proper access controls
4. Include error constants
5. Write clean, readable functions
6. Add comprehensive testing considerations`;

export async function generateContract(prompt: string, contractType?: string): Promise<string> {
  try {
    const enhancedPrompt = contractType 
      ? `Generate a ${contractType} smart contract with the following requirements: ${prompt}`
      : prompt;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: CLARITY_SYSTEM_PROMPT },
        { role: "user", content: enhancedPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content || '';
    
    // Extract only the Clarity code from the response
    const codeMatch = content.match(/```clarity\n([\s\S]*?)```/) || 
                      content.match(/```\n([\s\S]*?)```/);
    
    return codeMatch ? codeMatch[1].trim() : content;
  } catch (error) {
    console.error('Error generating contract:', error);
    throw new Error('Failed to generate contract');
  }
}

export async function generateTests(contractCode: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are an expert at writing comprehensive tests for Clarity smart contracts using Clarinet SDK. Generate thorough test cases that cover all functions, edge cases, and potential vulnerabilities."
        },
        { 
          role: "user", 
          content: `Generate comprehensive TypeScript tests for this Clarity contract using Clarinet SDK:\n\n${contractCode}`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error generating tests:', error);
    throw new Error('Failed to generate tests');
  }
}

export async function explainContract(contractCode: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are an expert Clarity developer. Explain smart contracts in clear, simple terms."
        },
        { 
          role: "user", 
          content: `Explain this Clarity smart contract, including its purpose, main functions, and how to use it:\n\n${contractCode}`
        }
      ],
      temperature: 0.5,
      max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error explaining contract:', error);
    throw new Error('Failed to explain contract');
  }
}

export async function improveContract(contractCode: string, improvements: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: CLARITY_SYSTEM_PROMPT },
        { 
          role: "user", 
          content: `Improve this Clarity contract based on the following requirements:\n\nRequirements: ${improvements}\n\nOriginal Contract:\n${contractCode}`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content || '';
    const codeMatch = content.match(/```clarity\n([\s\S]*?)```/) || 
                      content.match(/```\n([\s\S]*?)```/);
    
    return codeMatch ? codeMatch[1].trim() : content;
  } catch (error) {
    console.error('Error improving contract:', error);
    throw new Error('Failed to improve contract');
  }
}
