import { NextRequest, NextResponse } from 'next/server';
import { Bounty } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/bounties/[id] - Get a specific bounty
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const bounty = await Bounty.findById(params.id)
      .populate('creator', 'displayName avatar');

    if (!bounty) {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty not found' } },
        { status: 404 }
      );
    }

    // Increment view count
    await Bounty.findByIdAndUpdate(params.id, { $inc: { viewCount: 1 } });

    return NextResponse.json({
      success: true,
      data: bounty
    });
  } catch (error) {
    console.error('Error fetching bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch bounty' } },
      { status: 500 }
    );
  }
}

// PUT /api/bounties/[id] - Update a bounty
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const bounty = await Bounty.findById(params.id);

    if (!bounty) {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (bounty.creatorAddress !== body.creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    const updatedBounty = await Bounty.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    ).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedBounty
    });
  } catch (error) {
    console.error('Error updating bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to update bounty' } },
      { status: 500 }
    );
  }
}

// DELETE /api/bounties/[id] - Delete a bounty
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const creatorAddress = searchParams.get('creatorAddress');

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

    await Bounty.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Bounty deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to delete bounty' } },
      { status: 500 }
    );
  }
}