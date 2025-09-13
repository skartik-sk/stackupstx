import { NextRequest, NextResponse } from 'next/server';
import { Bounty } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/bounties - Get all bounties
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const skills = searchParams.get('skills');
    const category = searchParams.get('category');
    const difficulty = searchParams.get('difficulty');
    const minAmount = searchParams.get('minAmount');
    const maxAmount = searchParams.get('maxAmount');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query['metadata.category'] = category;
    }

    if (difficulty && difficulty !== 'all') {
      query['metadata.difficulty'] = difficulty;
    }

    if (skills && skills !== 'all') {
      query.skills = { $in: skills.split(',') };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } }
      ];
    }

    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = parseInt(minAmount);
      if (maxAmount) query.amount.$lte = parseInt(maxAmount);
    }

    // Sort options
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const bounties = await Bounty.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      ;

    const total = await Bounty.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: bounties,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching bounties:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch bounties' } },
      { status: 500 }
    );
  }
}

// POST /api/bounties - Create a new bounty
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const {
      title,
      description,
      creatorAddress,
      amount,
      skills,
      deadline,
      metadata
    } = body;

    // Validate required fields
    if (!title || !description || !creatorAddress || !amount || !metadata) {
      return NextResponse.json(
        { success: false, error: { message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const bounty = await Bounty.create({
      title,
      description,
      creatorAddress,
      amount: parseInt(amount),
      skills: skills || [],
      deadline: deadline ? new Date(deadline) : undefined,
      metadata: {
        category: metadata.category || 'Development',
        difficulty: metadata.difficulty || 'intermediate',
        estimatedHours: metadata.estimatedHours,
        ...metadata
      }
    });

    return NextResponse.json({
      success: true,
      data: bounty
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating bounty:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to create bounty' } },
      { status: 500 }
    );
  }
}