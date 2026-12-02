import { NextRequest, NextResponse } from 'next/server';
import { 
  deployContract, 
  validateContractName, 
  estimateDeploymentFee,
  getContractInfo,
  getTransactionStatus 
} from '@/app/lib/deploy-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'deploy': {
        const { contractName, contractCode, network, senderKey, fee, nonce } = params;
        
        if (!contractName || !contractCode || !network || !senderKey) {
          return NextResponse.json(
            { error: 'Missing required parameters' },
            { status: 400 }
          );
        }

        if (!validateContractName(contractName)) {
          return NextResponse.json(
            { error: 'Invalid contract name. Must be alphanumeric with hyphens, starting with a letter.' },
            { status: 400 }
          );
        }

        const result = await deployContract({
          contractName,
          contractCode,
          network,
          senderKey,
          fee,
          nonce,
        });

        return NextResponse.json(result);
      }

      case 'estimate-fee': {
        const { contractCode } = params;
        
        if (!contractCode) {
          return NextResponse.json(
            { error: 'Contract code is required' },
            { status: 400 }
          );
        }

        const fee = estimateDeploymentFee(contractCode);
        
        return NextResponse.json({
          success: true,
          fee,
          feeInStx: fee / 1000000,
        });
      }

      case 'get-info': {
        const { contractId, network } = params;
        
        if (!contractId || !network) {
          return NextResponse.json(
            { error: 'Contract ID and network are required' },
            { status: 400 }
          );
        }

        const info = await getContractInfo(contractId, network);
        
        if (!info) {
          return NextResponse.json(
            { error: 'Contract not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({
          success: true,
          info,
        });
      }

      case 'check-status': {
        const { txId, network } = params;
        
        if (!txId || !network) {
          return NextResponse.json(
            { error: 'Transaction ID and network are required' },
            { status: 400 }
          );
        }

        const status = await getTransactionStatus(txId, network);
        
        if (!status) {
          return NextResponse.json(
            { error: 'Transaction not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({
          success: true,
          status,
        });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Deploy API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process request', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
