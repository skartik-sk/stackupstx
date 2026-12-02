import { NextRequest, NextResponse } from 'next/server';
import { getStackupAI, type GenerateRequest } from '@/app/lib/ai-service-stackup';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...requestData } = body;

    const stackupAI = getStackupAI();

    switch (action) {
      case 'generate': {
        console.log('Generating complete project with StackUp AI...');
        
        const generateRequest: GenerateRequest = {
          prompt: requestData.prompt || 'Create a simple smart contract',
          contractType: requestData.contractType,
          features: requestData.features || [],
          testRequirements: requestData.testRequirements || [],
          generateUI: requestData.generateUI !== false, // Default to true
          generateNPX: requestData.generateNPX !== false // Default to true
        };

        const response = await stackupAI.generateCompleteProject(generateRequest);

        if (!response.success) {
          return NextResponse.json({
            success: false,
            error: response.error || 'Failed to generate project',
            availableProviders: stackupAI.getAvailableProviders()
          }, { status: 500 });
        }

        return NextResponse.json({
          success: true,
          data: {
            contract: response.contract,
            tests: response.tests,
            documentation: response.documentation,
            uiComponents: response.uiComponents,
            deploymentScript: response.deploymentScript,
            npmPackageConfig: response.npmPackageConfig,
            projectStructure: response.projectStructure,
            provider: response.provider
          },
          metadata: {
            timestamp: new Date().toISOString(),
            provider: response.provider,
            features: generateRequest.features,
            contractType: generateRequest.contractType
          }
        });
      }

      case 'test-connection': {
        console.log('Testing AI connection...');
        const testResult = await stackupAI.testConnection();
        
        return NextResponse.json({
          success: testResult.success,
          data: {
            provider: testResult.provider,
            available: stackupAI.getAvailableProviders(),
            configured: stackupAI.getProviderInfo().configured
          },
          error: testResult.error
        });
      }

      case 'provider-info': {
        const info = stackupAI.getProviderInfo();
        
        return NextResponse.json({
          success: true,
          data: {
            preferred: info.preferred,
            available: info.available,
            providers: info.configured.map(p => ({
              name: p.name,
              available: p.available,
              model: p.model,
              freeLimit: p.freeLimit
            }))
          }
        });
      }

      case 'switch-provider': {
        const { provider } = requestData;
        const success = stackupAI.setPreferredProvider(provider);
        
        return NextResponse.json({
          success,
          data: {
            newProvider: success ? provider : stackupAI.getProviderInfo().preferred,
            available: stackupAI.getAvailableProviders()
          },
          error: success ? undefined : `Provider ${provider} not available`
        });
      }

      case 'explain-contract': {
        const { contractCode } = requestData;
        if (!contractCode) {
          return NextResponse.json({
            success: false,
            error: 'Contract code is required'
          }, { status: 400 });
        }

        const response = await stackupAI.generateCompleteProject({
          prompt: `Explain this Clarity smart contract in detail, including its purpose, functions, security considerations, and usage examples:\n\n${contractCode}`,
          generateUI: false,
          generateNPX: false
        });

        return NextResponse.json({
          success: response.success,
          data: {
            explanation: response.documentation,
            provider: response.provider
          },
          error: response.error
        });
      }

      case 'improve-contract': {
        const { contractCode, improvements } = requestData;
        if (!contractCode || !improvements) {
          return NextResponse.json({
            success: false,
            error: 'Both contract code and improvement requirements are required'
          }, { status: 400 });
        }

        const response = await stackupAI.generateCompleteProject({
          prompt: `Improve this Clarity smart contract based on these requirements:\n\nImprovements needed: ${improvements}\n\nCurrent contract:\n${contractCode}`,
          generateUI: requestData.generateUI !== false,
          generateNPX: requestData.generateNPX !== false
        });

        return NextResponse.json({
          success: response.success,
          data: {
            improvedContract: response.contract,
            tests: response.tests,
            documentation: response.documentation,
            uiComponents: response.uiComponents,
            provider: response.provider
          },
          error: response.error
        });
      }

      case 'generate-tests': {
        const { contractCode } = requestData;
        if (!contractCode) {
          return NextResponse.json({
            success: false,
            error: 'Contract code is required for test generation'
          }, { status: 400 });
        }

        const response = await stackupAI.generateCompleteProject({
          prompt: `Generate comprehensive test suites for this Clarity smart contract using Clarinet SDK. Include unit tests for all functions, edge cases, error handling, and integration tests:\n\n${contractCode}`,
          generateUI: false,
          generateNPX: false
        });

        return NextResponse.json({
          success: response.success,
          data: {
            tests: response.tests,
            documentation: response.documentation,
            provider: response.provider
          },
          error: response.error
        });
      }

      case 'generate-ui': {
        const { contractCode, contractName } = requestData;
        if (!contractCode) {
          return NextResponse.json({
            success: false,
            error: 'Contract code is required for UI generation'
          }, { status: 400 });
        }

        const response = await stackupAI.generateCompleteProject({
          prompt: `Create a complete React UI for this Clarity smart contract with Stacks wallet integration. Include all contract functions as interactive components with proper error handling and responsive design:\n\nContract Name: ${contractName || 'Smart Contract'}\nContract Code:\n${contractCode}`,
          generateUI: true,
          generateNPX: false
        });

        return NextResponse.json({
          success: response.success,
          data: {
            uiComponents: response.uiComponents,
            documentation: response.documentation,
            provider: response.provider
          },
          error: response.error
        });
      }

      case 'generate-npx-package': {
        const { contractCode, contractName, projectDescription } = requestData;
        if (!contractCode || !contractName) {
          return NextResponse.json({
            success: false,
            error: 'Contract code and name are required for NPX package generation'
          }, { status: 400 });
        }

        const response = await stackupAI.generateCompleteProject({
          prompt: `Create a complete NPX-distributable package for this Clarity smart contract:\n\nProject Name: ${contractName}\nDescription: ${projectDescription || 'AI-generated Stacks smart contract'}\nContract Code:\n${contractCode}`,
          generateUI: true,
          generateNPX: true
        });

        return NextResponse.json({
          success: response.success,
          data: {
            projectStructure: response.projectStructure,
            npmPackageConfig: response.npmPackageConfig,
            deploymentScript: response.deploymentScript,
            documentation: response.documentation,
            provider: response.provider
          },
          error: response.error
        });
      }

      default:
        return NextResponse.json({
          success: false,
          error: `Unknown action: ${action}. Available actions: generate, test-connection, provider-info, switch-provider, explain-contract, improve-contract, generate-tests, generate-ui, generate-npx-package`
        }, { status: 400 });
    }

  } catch (error) {
    console.error('StackUp API error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      availableProviders: (() => {
        try {
          return getStackupAI().getAvailableProviders();
        } catch {
          return [];
        }
      })()
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const stackupAI = getStackupAI();
    const info = stackupAI.getProviderInfo();
    
    return NextResponse.json({
      success: true,
      data: {
        status: 'StackUp API is running',
        version: '1.0.0',
        preferred_provider: info.preferred,
        available_providers: info.available,
        providers: info.configured.map(p => ({
          name: p.name,
          available: p.available,
          model: p.model,
          freeLimit: p.freeLimit
        })),
        endpoints: [
          'POST /api/stackup - Main generation endpoint',
          'GET /api/stackup - Status and provider information'
        ],
        actions: [
          'generate - Generate complete project',
          'test-connection - Test AI provider connection',
          'provider-info - Get provider information',
          'switch-provider - Switch preferred AI provider',
          'explain-contract - Explain existing contract',
          'improve-contract - Improve existing contract',
          'generate-tests - Generate test suite',
          'generate-ui - Generate React UI',
          'generate-npx-package - Generate NPX package'
        ]
      }
    });
    
  } catch (error) {
    console.error('StackUp status check error:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to get StackUp status',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
