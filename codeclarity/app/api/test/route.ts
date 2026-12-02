import { NextRequest, NextResponse } from 'next/server';
import { runTests, generateTestSuite, generateTestReport } from '@/app/lib/test-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contractCode, action = 'run' } = body;

    if (!contractCode) {
      return NextResponse.json(
        { error: 'Contract code is required' },
        { status: 400 }
      );
    }

    if (action === 'generate') {
      // Generate test suite
      const testSuite = await generateTestSuite(contractCode);
      return NextResponse.json({
        success: true,
        testSuite,
        timestamp: new Date().toISOString()
      });
    }

    // Run tests
    const testSuite = await generateTestSuite(contractCode);
    const results = await runTests(contractCode, testSuite);
    const report = generateTestReport(results);

    return NextResponse.json({
      success: true,
      results,
      report,
      summary: {
        total: results.length,
        passed: results.filter(r => r.status === 'passed').length,
        failed: results.filter(r => r.status === 'failed').length,
        pending: results.filter(r => r.status === 'pending').length,
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test API Error:', error);
    return NextResponse.json(
      { error: 'Failed to run tests', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
