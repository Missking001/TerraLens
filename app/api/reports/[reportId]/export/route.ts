import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { generatePdf } from '@/lib/pdf/export';
import { db } from '@/lib/db/client';
import { reports } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { reportId } = await context.params;

  try {
    // Verify ownership
    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Report not found' } },
        { status: 404 }
      );
    }

    // Generate PDF
    const { buffer, filename } = await generatePdf(reportId);

    // Return PDF as response
    return new NextResponse(Buffer.from(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('[POST /api/reports/[id]/export]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to export report' } },
      { status: 500 }
    );
  }
}
