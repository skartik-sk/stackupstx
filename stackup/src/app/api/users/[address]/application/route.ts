import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// POST /api/users/[address]/application - Track application submission
export async function POST(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    await dbConnect();

    const user = await User.findOne({ address: params.address });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { message: 'User not found' } },
        { status: 404 }
      );
    }

    // Check if we need to reset monthly count
    const now = new Date();
    const lastReset = new Date(user.lastApplicationReset);
    const monthsDiff = (now.getMonth() - lastReset.getMonth()) +
                      (now.getFullYear() - lastReset.getFullYear()) * 12;

    if (monthsDiff >= 1) {
      user.applicationCount = 1;
      user.lastApplicationReset = now;
    } else {
      user.applicationCount += 1;
    }

    await user.save();

    // Check if user can still apply (limit of 5 per month)
    const canApply = user.applicationCount <= 5;

    return NextResponse.json({
      success: true,
      data: {
        applicationCount: user.applicationCount,
        canApply
      }
    });
  } catch (error) {
    console.error('Error tracking application:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to track application' } },
      { status: 500 }
    );
  }
}