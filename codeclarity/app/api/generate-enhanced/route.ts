import { NextRequest, NextResponse } from 'next/server';
import { AIService, AIServiceConfig, GenerateCodeRequest } from '../../lib/ai-service-enhanced';
import { PackageGenerator, PackageGenerationOptions } from '../../lib/package-generator-enhanced';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      prompt,
      contractType,
      features,
      testRequirements,
      aiProvider,
      apiKey,
      projectName,
      generatePackage = false,
      author,
      description
    } = body;

    // Validate required fields
    if (!prompt || !aiProvider || !apiKey) {
      return NextResponse.json(
        { error: 'Missing required fields: prompt, aiProvider, and apiKey are required' },
        { status: 400 }
      );
    }

    // Initialize AI service
    const aiConfig: AIServiceConfig = {
      provider: aiProvider,
      apiKey: apiKey
    };

    const aiService = new AIService(aiConfig);

    // Test AI connection first
    const connectionTest = await aiService.testConnection();
    if (!connectionTest) {
      return NextResponse.json(
        { error: `Failed to connect to ${aiProvider}. Please check your API key.` },
        { status: 400 }
      );
    }

    // Generate contract and related code
    const generateRequest: GenerateCodeRequest = {
      prompt,
      contractType,
      features: features || [],
      testRequirements: testRequirements || []
    };

    const codeResponse = await aiService.generateContract(generateRequest);

    // If package generation is requested, create NPX package
    let packageInfo = null;
    if (generatePackage && projectName) {
      const packageGenerator = new PackageGenerator();
      
      const packageOptions: PackageGenerationOptions = {
        projectName,
        version: '1.0.0',
        description: description || `Generated Stacks dApp: ${projectName}`,
        author: author || 'StackUp Platform',
        outputPath: '/tmp'
      };

      try {
        packageInfo = await packageGenerator.generateNPXPackage(codeResponse, packageOptions);
      } catch (packageError) {
        console.error('Package generation failed:', packageError);
        // Don't fail the entire request if package generation fails
        packageInfo = { error: 'Package generation failed' };
      }
    }

    // Return comprehensive response
    return NextResponse.json({
      success: true,
      data: {
        contract: codeResponse.contract,
        tests: codeResponse.tests,
        documentation: codeResponse.documentation,
        uiComponents: codeResponse.uiComponents,
        deploymentScript: codeResponse.deploymentScript,
        npmPackageJson: codeResponse.npmPackageJson,
        packageInfo,
        metadata: {
          aiProvider,
          projectName,
          features,
          generatedAt: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('Generation failed:', error);
    return NextResponse.json(
      { 
        error: 'Code generation failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'OK',
    message: 'Enhanced StackUp API is running',
    endpoints: {
      generate: 'POST /api/generate-enhanced - Generate complete Stacks dApp',
      deploy: 'POST /api/deploy-enhanced - Deploy contract to Stacks',
      test: 'POST /api/test-enhanced - Run contract tests',
      package: 'POST /api/package-enhanced - Generate NPX package'
    },
    features: [
      'Multi-AI provider support (OpenAI, Gemini, Claude)',
      'Complete project generation',
      'NPX package creation',
      'Automated testing',
      'One-click deployment',
      'UI component generation'
    ]
  });
}
