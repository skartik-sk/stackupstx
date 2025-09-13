import { NextRequest, NextResponse } from 'next/server';
import { Project } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/projects/[id] - Get a specific project
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const project = await Project.findById(params.id);

    if (!project) {
      return NextResponse.json(
        { success: false, error: { message: 'Project not found' } },
        { status: 404 }
      );
    }

    // Increment view count
    await Project.findByIdAndUpdate(params.id, { $inc: { viewCount: 1 } });

    return NextResponse.json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch project' } },
      { status: 500 }
    );
  }
}

// PUT /api/projects/[id] - Update a project
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const body = await request.json();
    const project = await Project.findById(params.id);

    if (!project) {
      return NextResponse.json(
        { success: false, error: { message: 'Project not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (project.creatorAddress !== body.creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    const updatedProject = await Project.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: updatedProject
    });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to update project' } },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id] - Delete a project
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const creatorAddress = searchParams.get('creatorAddress');

    const project = await Project.findById(params.id);

    if (!project) {
      return NextResponse.json(
        { success: false, error: { message: 'Project not found' } },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (project.creatorAddress !== creatorAddress) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    await Project.findByIdAndDelete(params.id);

    // Update user's project count
    const { User } = await import('@/lib/models');
    await User.findOneAndUpdate(
      { address: creatorAddress },
      { $inc: { 'stats.projectsFunded': -1 } }
    );

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to delete project' } },
      { status: 500 }
    );
  }
}