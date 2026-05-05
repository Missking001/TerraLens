import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { reports } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

const CreateReportSchema = z.object({
  clientId: z.string().uuid(),
  title: z.string().min(1).max(255),
  template: z.enum(['agriculture', 'construction', 'environmental']),
  surveyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = CreateReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten().fieldErrors } },
        { status: 400 }
      );
    }

    const [newReport] = await db.insert(reports).values({
      userId: session.user.id,
      clientId: parsed.data.clientId,
      title: parsed.data.title,
      template: parsed.data.template,
      surveyDate: parsed.data.surveyDate,
      status: 'draft',
      version: 1,
    }).returning();

    return NextResponse.json({ success: true, data: newReport }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/reports]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create report' } },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  try {
    const data = await db
      .select()
      .from(reports)
      .where(eq(reports.userId, session.user.id))
      .orderBy(desc(reports.createdAt));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('[GET /api/reports]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch reports' } },
      { status: 500 }
    );
  }
}
