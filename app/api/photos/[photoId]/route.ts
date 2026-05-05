import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { photos, reports } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

const TagPhotoSchema = z.object({
  category: z.enum(['crop_health', 'boundary_marker', 'erosion', 'infrastructure_damage']),
  fieldNote: z.string().max(300).optional().or(z.literal('')),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { photoId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { photoId } = params;

  try {
    const body = await req.json();
    const parsed = TagPhotoSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten().fieldErrors } },
        { status: 400 }
      );
    }

    // Verify ownership via report
    const [photo] = await db
      .select()
      .from(photos)
      .where(eq(photos.photoId, photoId))
      .limit(1);

    if (!photo) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Photo not found' } },
        { status: 404 }
      );
    }

    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.reportId, photo.reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } },
        { status: 403 }
      );
    }

    const [updatedPhoto] = await db
      .update(photos)
      .set({
        category: parsed.data.category,
        fieldNote: parsed.data.fieldNote || null,
        status: 'pending', // Reset status if it was previously generated/flagged?
      })
      .where(eq(photos.photoId, photoId))
      .returning();

    return NextResponse.json({ success: true, data: updatedPhoto });
  } catch (error) {
    console.error('[PATCH /api/photos/[id]]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update photo' } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { photoId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { photoId } = params;

  try {
    const [photo] = await db.select().from(photos).where(eq(photos.photoId, photoId)).limit(1);
    if (!photo) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.reportId, photo.reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });

    await db.delete(photos).where(eq(photos.photoId, photoId));
    
    // In a real app, also delete from S3
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/photos/[id]]', error);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}
