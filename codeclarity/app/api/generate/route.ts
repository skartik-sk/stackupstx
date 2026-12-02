import { NextRequest, NextResponse } from 'next/server';
import { generateContract, explainContract, improveContract } from '@/app/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, contractType, action = 'generate', contractCode, improvements } = body;

    if (!prompt && action === 'generate') {
      return NextResponse.json(
        { error: 'Prompt is required for generation' },
        { status: 400 }
      );
    }

    let result: string;

    switch (action) {
      case 'generate':
        result = await generateContract(prompt, contractType);
        break;
      case 'explain':
        if (!contractCode) {
          return NextResponse.json(
            { error: 'Contract code is required for explanation' },
            { status: 400 }
          );
        }
        result = await explainContract(contractCode);
        break;
      case 'improve':
        if (!contractCode || !improvements) {
          return NextResponse.json(
            { error: 'Contract code and improvements are required' },
            { status: 400 }
          );
        }
        result = await improveContract(contractCode, improvements);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({ 
      success: true,
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process request', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
