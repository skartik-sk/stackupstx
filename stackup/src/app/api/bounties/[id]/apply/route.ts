import { NextRequest, NextResponse } from 'next/server';
import { Bounty } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// PUT /api/bounties/[id]/apply - Apply to a bounty
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const { applicantAddress, proposal } = body;

    if (!applicantAddress || !proposal) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing applicant address or proposal' } },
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

    if (bounty.status !== 'open') {
      return NextResponse.json(
        { success: false, error: { message: 'Bounty is not open for applications' } },
        { status: 400 }
      );
    }

    // Check if user has already applied
    const existingApplication = bounty.applications.find(
      (app: any) => app.applicantAddress === applicantAddress
    );

    if (existingApplication) {
      return NextResponse.json(
        { success: false, error: { message: 'You have already applied to this bounty' } },
        { status: 400 }
      );
    }

    // Add application
    bounty.applications.push({
      applicantAddress,
      proposal,
      appliedAt: new Date(),
      status: 'pending'
    });

    await bounty.save();

    // Return updated bounty with applications
    const updatedBounty = await Bounty.findById(params.id).populate('creator', 'displayName avatar');

    return NextResponse.json({
      success: true,
      data: updatedBounty
    });
  } catch (error) {
    console.error('Error applying to bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to apply to bounty' } },
      { status: 500 }
    );
  }
}