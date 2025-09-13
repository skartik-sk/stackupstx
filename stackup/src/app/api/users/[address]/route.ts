import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/users/[address] - Get user profile (auto-creates if not exists)
export async function GET(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    await dbConnect();

    let user = await User.findOne({ address: params.address });

    // Auto-create user if doesn't exist
    if (!user) {
      user = await User.create({
        address: params.address,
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
    }

    return NextResponse.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch user profile' } },
      { status: 500 }
    );
  }
}

// PUT /api/users/[address] - Update user profile
export async function PUT(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const user = await User.findOne({ address: params.address });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { message: 'User not found' } },
        { status: 404 }
      );
    }

    // Only allow updating certain fields
    const allowedUpdates = [
      'displayName',
      'avatar',
      'verified',
      'profile',
      'username',
      'email',
      'profileData'
    ];

    const updates: any = {};
    allowedUpdates.forEach(field => {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    });

    const updatedUser = await User.findOneAndUpdate(
      { address: params.address },
      updates,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to update user profile' } },
      { status: 500 }
    );
  }
}