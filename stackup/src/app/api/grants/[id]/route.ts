import { NextRequest, NextResponse } from 'next/server';
import { Grant } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/grants/[id] - Get a specific grant
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const grant = await Grant.findById(params.id)
      .populate('creator', 'displayName avatar');

    if (!grant) {
      return NextResponse.json(
        { success: false, error: { message: 'Grant not found' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: grant
    });
  } catch (error) {
    console.error('Error fetching grant:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch grant' } },
      { status: 500 }
    );
  }
}

// PUT /api/grants/[id] - Update a grant
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const grant = await Grant.findById(params.id);

    if (!grant) {
      return NextResponse.json(
        { success: false, error: { message: 'Grant not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (grant.creatorAddress !== body.creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    const updatedGrant = await Grant.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    ).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedGrant
    });
  } catch (error) {
    console.error('Error updating grant:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to update grant' } },
      { status: 500 }
    );
  }
}

// DELETE /api/grants/[id] - Delete a grant
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const creatorAddress = searchParams.get('creatorAddress');

    const grant = await Grant.findById(params.id);

    if (!grant) {
      return NextResponse.json(
        { success: false, error: { message: 'Grant not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (grant.creatorAddress !== creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    await Grant.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Grant deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting grant:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to delete grant' } },
      { status: 500 }
    );
  }
}