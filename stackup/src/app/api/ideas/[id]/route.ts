import { NextRequest, NextResponse } from 'next/server';
import { Idea } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/ideas/[id] - Get a specific idea
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const idea = await Idea.findById(params.id)
      .populate('creator', 'displayName avatar');

    if (!idea) {
      return NextResponse.json(
        { success: false, error: { message: 'Idea not found' } },
        { status: 404 }
      );
    }

    // Increment view count
    await Idea.findByIdAndUpdate(params.id, { $inc: { viewCount: 1 } });

    return NextResponse.json({
      success: true,
      data: idea
    });
  } catch (error) {
    console.error('Error fetching idea:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch idea' } },
      { status: 500 }
    );
  }
}

// PUT /api/ideas/[id] - Update an idea
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const idea = await Idea.findById(params.id);

    if (!idea) {
      return NextResponse.json(
        { success: false, error: { message: 'Idea not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (idea.creatorAddress !== body.creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    const updatedIdea = await Idea.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    ).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedIdea
    });
  } catch (error) {
    console.error('Error updating idea:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to update idea' } },
      { status: 500 }
    );
  }
}

// DELETE /api/ideas/[id] - Delete an idea
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const creatorAddress = searchParams.get('creatorAddress');

    const idea = await Idea.findById(params.id);

    if (!idea) {
      return NextResponse.json(
        { success: false, error: { message: 'Idea not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (idea.creatorAddress !== creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    await Idea.findByIdAndDelete(params.id);

    // Update user's idea count
    const { User } = await import('@/lib/models');
    await User.findOneAndUpdate(
      { address: creatorAddress },
      { $inc: { 'stats.ideasSubmitted': -1 } }
    );

    return NextResponse.json({
      success: true,
      message: 'Idea deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting idea:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to delete idea' } },
      { status: 500 }
    );
  }
}