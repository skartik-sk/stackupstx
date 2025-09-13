import { NextRequest, NextResponse } from 'next/server';
import { Grant } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/grants - Get all grants
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const difficulty = searchParams.get('difficulty');
    const minFunding = searchParams.get('minFunding');
    const maxFunding = searchParams.get('maxFunding');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (difficulty && difficulty !== 'all') {
      query['metadata.difficulty'] = difficulty;
    }

    if (minFunding || maxFunding) {
      query.fundingGoal = {};
      if (minFunding) query.fundingGoal.$gte = parseInt(minFunding);
      if (maxFunding) query.fundingGoal.$lte = parseInt(maxFunding);
    }

    // Sort options
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const grants = await Grant.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      ;

    const total = await Grant.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: grants,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching grants:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch grants' } },
      { status: 500 }
    );
  }
}

// POST /api/grants - Create a new grant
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
      deadline,
      metadata
    } = body;

    // Validate required fields
    if (!title || !description || !creatorAddress || !fundingGoal || !category) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const grant = await Grant.create({
      title,
      description,
      creatorAddress,
      fundingGoal: parseInt(fundingGoal),
      currentFunding: 0,
      category,
      skills: skills || [],
      milestones: milestones || [],
      deadline: deadline ? new Date(deadline) : undefined,
      metadata: {
        difficulty: metadata.difficulty || 'intermediate',
        estimatedTime: metadata.estimatedTime || '',
        tags: metadata.tags || [],
        requirements: metadata.requirements || [],
        ...metadata
      }
    });

    return NextResponse.json({
      success: true,
      data: grant
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating grant:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to create grant' } },
      { status: 500 }
    );
  }
}