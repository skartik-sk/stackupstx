import { NextRequest, NextResponse } from 'next/server';
import { Bounty } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// PUT /api/bounties/[id]/select-winner - Select winner for bounty
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const { creatorAddress, winnerAddress, applicationId } = body;

    if (!creatorAddress || !winnerAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing creator address or winner address' } },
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

    if (bounty.status !== 'open') {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty is not open' } },
        { status: 400 }
      );
    }

    // Find the application and update it
    const application = bounty.applications.find((app: any) =>
      app.applicantAddress === winnerAddress || app._id?.toString() === applicationId
    );

    if (!application) {
      return NextResponse.json(
        { success: false, error: { message: 'Application not found' } },
        { status: 404 }
      );
    }

    // Update all applications
    bounty.applications.forEach((app: any) => {
      if (app.applicantAddress === winnerAddress || app._id?.toString() === applicationId) {
        app.status = 'accepted';
      } else {
        app.status = 'rejected';
      }
    });

    // Update bounty status and set winner
    bounty.status = 'in_progress';
    bounty.workerAddress = winnerAddress;

    await bounty.save();

    // Return updated bounty
    const updatedBounty = await Bounty.findById(params.id).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedBounty
    });
  } catch (error) {
    console.error('Error selecting winner:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to select winner' } },
      { status: 500 }
    );
  }
}