import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/lib/models';
import dbConnect from '@/lib/mongodb';

// GET /api/users/[address]/applications - Get application count and status
export async function GET(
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

    let applicationCount = user.applicationCount;
    if (monthsDiff >= 1) {
      applicationCount = 0; // Reset for new month
    }

    // Check if user can still apply (limit of 5 per month)
    const canApply = applicationCount < 5;

    return NextResponse.json({
      success: true,
      data: {
        applicationCount,
        canApply,
        remaining: 5 - applicationCount,
        lastReset: user.lastApplicationReset
      }
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch applications' } },
      { status: 500 }
    );
  }
}