import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { photos, reports } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(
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
    // Verify report belongs to user
    const [report] = await db
      .select({ userId: reports.userId })
      .from(reports)
      .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Report not found' } },
        { status: 404 }
      );
    }

    const data = await db
      .select()
      .from(photos)
      .where(eq(photos.reportId, reportId))
      .orderBy(photos.sortOrder);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('[GET /api/reports/[id]/photos]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch photos' } },
      { status: 500 }
    );
  }
}
