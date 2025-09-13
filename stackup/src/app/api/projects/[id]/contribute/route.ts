import { NextRequest, NextResponse } from 'next/server';
import { Project } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// POST /api/projects/[id]/contribute - Contribute to a project
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const { address, amount } = body;

    if (!address || !amount) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing address or amount' } },
        { status: 400 }
      );
    }

    const project = await Project.findById(params.id);

    if (!project) {
      return NextResponse.json(
        { success: false, error: { message: 'Project not found' } },
        { status: 404 }
      );
    }

    if (project.status !== 'planning' && project.status !== 'active') {
      return NextResponse.json(
        { success: false, error: { message: 'Project is not accepting contributions' } },
        { status: 400 }
      );
    }

    // Add contribution
    const contribution = {
      address,
      amount: parseInt(amount),
      timestamp: new Date()
    };

    const updatedProject = await Project.findByIdAndUpdate(
      params.id,
      {
        $inc: { currentFunding: parseInt(amount) },
        $push: { contributors: contribution }
      },
      { new: true }
    );

    // Update project status if funding goal is met
    if (updatedProject.currentFunding >= updatedProject.fundingGoal) {
      updatedProject.status = 'active';
      await updatedProject.save();
    }

    return NextResponse.json({
      success: true,
      data: updatedProject,
      message: 'Contribution successful'
    });
  } catch (error) {
    console.error('Error processing contribution:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to process contribution' } },
      { status: 500 }
    );
  }
}