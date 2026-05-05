import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { photos, reports } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(
  req: NextRequest,
  { params }: { params: { reportId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { reportId } = params;

  try {
    // Verify ownership
    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    const data = await db
      .select()
      .from(photos)
      .where(eq(photos.reportId, reportId))
      .orderBy(photos.sortOrder);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('[GET /api/reports/[id]/photos]', error);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}
