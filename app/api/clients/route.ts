import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { clients } from '@/lib/db/schema';
import { eq, desc, lt, and } from 'drizzle-orm';
import { z } from 'zod';

const CreateClientSchema = z.object({
  clientName: z.string().min(1).max(255),
  contactEmail: z.string().email().optional().or(z.literal('')),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  console.log('[DEBUG] Session in /api/clients:', JSON.stringify(session, null, 2));
  
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get('cursor');
  const limit = Math.min(Number(searchParams.get('limit')) || 20, 50);

  try {
    let query = db
      .select()
      .from(clients)
      .where(eq(clients.userId, session.user.id))
      .orderBy(desc(clients.createdAt))
      .limit(limit + 1);

    if (cursor) {
      // For cursor-based pagination using createdAt
      // Note: This is a simplified version. Usually you'd use a combined cursor or a unique ID.
      // But let's follow the architecture.md preference.
      const cursorDate = new Date(cursor);
      query = db
        .select()
        .from(clients)
        .where(
          and(
            eq(clients.userId, session.user.id),
            lt(clients.createdAt, cursorDate)
          )
        )
        .orderBy(desc(clients.createdAt))
        .limit(limit + 1);
    }

    const data = await query;
    const hasMore = data.length > limit;
    const items = hasMore ? data.slice(0, limit) : data;
    const nextCursor = hasMore ? items[items.length - 1].createdAt.toISOString() : null;

    return NextResponse.json({
      success: true,
      data: items,
      meta: { nextCursor, hasMore }
    });
  } catch (error) {
    console.error('[GET /api/clients]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch clients' } },
      { status: 500 }
    );
  }
}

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
    const parsed = CreateClientSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten().fieldErrors } },
        { status: 400 }
      );
    }

    const [newClient] = await db.insert(clients).values({
      userId: session.user.id,
      clientName: parsed.data.clientName,
      contactEmail: parsed.data.contactEmail || null,
    }).returning();

    return NextResponse.json({ success: true, data: newClient }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/clients]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create client' } },
      { status: 500 }
    );
  }
}
