import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// POST /api/auth/wallet - Authenticate with wallet
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { stxAddress, btcAddress, publicKey } = body;

    if (!stxAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing STX address' } },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await User.findOne({ address: stxAddress });

    if (!user) {
      user = await User.create({
        address: stxAddress,
        stxAddress,
        btcAddress,
        publicKey,
        verified: {
          wallet: true,
          github: false,
          twitter: false
        },
        stats: {
          bountiesCompleted: 0,
          projectsFunded: 0,
          grantsReceived: 0,
          ideasSubmitted: 0
        },
        applicationCount: 0,
        lastApplicationReset: new Date()
      });
    } else {
      // Update user data if provided
      if (btcAddress) user.btcAddress = btcAddress;
      if (publicKey) user.publicKey = publicKey;
      user.verified.wallet = true;
      await user.save();
    }

    return NextResponse.json({
      success: true,
      data: {
        user,
        message: 'Wallet authentication successful'
      }
    });
  } catch (error) {
    console.error('Error authenticating wallet:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to authenticate wallet' } },
      { status: 500 }
    );
  }
}