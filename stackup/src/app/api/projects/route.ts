import { NextRequest, NextResponse } from 'next/server';
import { Project } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/projects - Get all projects
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } }
      ];
    }

    const sort: any = {};
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const projects = await Project.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      ;

    const total = await Project.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: projects,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch projects' } },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const {
      title,
      description,
      creatorAddress,
      fundingGoal,
      category,
      skills,
      milestones,
      metadata
    } = body;

    // Validate required fields
    if (!title || !description || !creatorAddress || !fundingGoal) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const project = await Project.create({
      title,
      description,
      creatorAddress,
      fundingGoal: parseInt(fundingGoal),
      currentFunding: 0,
      category: category || 'general',
      skills: skills || [],
      milestones: milestones || [],
      status: 'planning',
      contributors: [],
      applications: [],
      metadata: {
        difficulty: metadata?.difficulty || 'intermediate',
        estimatedTime: metadata?.estimatedTime || '',
        tags: metadata?.tags || [],
        requirements: metadata?.requirements || [],
        ...metadata
      }
    });

    // Update user's project count
    const { User } = await import('@/lib/models');
    await User.findOneAndUpdate(
      { address: creatorAddress },
      { $inc: { 'stats.projectsFunded': 1 } }
    );

    return NextResponse.json({
      success: true,
      data: project,
      message: 'Project created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to create project' } },
      { status: 500 }
    );
  }
}