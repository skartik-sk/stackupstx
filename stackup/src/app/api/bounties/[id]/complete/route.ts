import { NextRequest, NextResponse } from 'next/server';
import { Bounty } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// PUT /api/bounties/[id]/complete - Complete a bounty
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const { creatorAddress, contractBountyId } = body;

    if (!creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing creator address' } },
        { status: 400 }
      );
    }

    const bounty = await Bounty.findById(params.id);

    if (!bounty) {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (bounty.creatorAddress !== creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    if (bounty.status !== 'in_progress') {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty is not in progress' } },
        { status: 400 }
      );
    }

    // Update bounty status
    bounty.status = 'completed';
    if (contractBountyId) {
      bounty.contractBountyId = contractBountyId;
    }

    await bounty.save();

    // Update user stats for winner
    if (bounty.workerAddress) {
      const { User } = await import('@/lib/models');
      await User.findOneAndUpdate(
        { address: bounty.workerAddress },
        {
          $inc: {
            'stats.bountiesCompleted': 1,
            'totalEarned': bounty.amount
          }
        }
      );
    }

    // Return updated bounty
    const updatedBounty = await Bounty.findById(params.id).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedBounty
    });
  } catch (error) {
    console.error('Error completing bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to complete bounty' } },
      { status: 500 }
    );
  }
}