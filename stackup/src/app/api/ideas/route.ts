import { NextRequest, NextResponse } from 'next/server';
import { Idea } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/ideas - Get all ideas
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const tags = searchParams.get('tags');
    const featured = searchParams.get('featured');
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

    if (tags && tags !== 'all') {
      query.tags = { $in: tags.split(',') };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    // Sort options
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const ideas = await Idea.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      ;

    const total = await Idea.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: ideas,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching ideas:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch ideas' } },
      { status: 500 }
    );
  }
}

// POST /api/ideas - Create a new idea
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const {
      title,
      description,
      creatorAddress,
      category,
      tags,
      metadata
    } = body;

    // Validate required fields
    if (!title || !description || !creatorAddress || !category) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const idea = await Idea.create({
      title,
      description,
      creatorAddress,
      category,
      tags: tags || [],
      upvotes: [],
      downvotes: [],
      implementationProjects: [],
      viewCount: 0,
      featured: false,
      comments: [],
      collaborators: [],
      resources: [],
      metadata: {
        difficulty: metadata?.difficulty || 'intermediate',
        estimatedTime: metadata?.estimatedTime || '',
        requiredSkills: metadata?.requiredSkills || [],
        marketPotential: metadata?.marketPotential || 'medium',
        feasibility: metadata?.feasibility || 'medium',
        ...(metadata || {})
      }
    });

    // Update user's idea count
    const { User } = await import('@/lib/models');
    await User.findOneAndUpdate(
      { address: creatorAddress },
      { $inc: { 'stats.ideasSubmitted': 1 } }
    );

    return NextResponse.json({
      success: true,
      data: idea
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating idea:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to create idea' } },
      { status: 500 }
    );
  }
}