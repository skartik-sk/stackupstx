import { NextRequest, NextResponse } from 'next/server';
import { Idea } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// PUT /api/ideas/[id]/vote - Vote on an idea
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const { voterAddress, voteType } = body;

    if (!voterAddress || !voteType) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing voter address or vote type' } },
        { status: 400 }
      );
    }

    if (!['upvote', 'downvote', 'remove'].includes(voteType)) {
      return NextResponse.json(
        { success: false, error: { message: 'Invalid vote type' } },
        { status: 400 }
      );
    }

    const idea = await Idea.findById(params.id);

    if (!idea) {
      return NextResponse.json(
        { success: false, error: { message: 'Idea not found' } },
        { status: 404 }
      );
    }

    // Remove existing votes
    idea.upvotes = idea.upvotes.filter((vote: any) => vote.voterAddress !== voterAddress);
    idea.downvotes = idea.downvotes.filter((vote: any) => vote.voterAddress !== voterAddress);

    // Add new vote if not removing
    if (voteType !== 'remove') {
      if (voteType === 'upvote') {
        idea.upvotes.push({
          voterAddress,
          votedAt: new Date()
        });
      } else {
        idea.downvotes.push({
          voterAddress,
          votedAt: new Date()
        });
      }
    }

    await idea.save();

    // Return updated idea
    const updatedIdea = await Idea.findById(params.id).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedIdea
    });
  } catch (error) {
    console.error('Error voting on idea:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to vote on idea' } },
      { status: 500 }
    );
  }
}