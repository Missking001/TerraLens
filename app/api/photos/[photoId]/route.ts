import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { photos, reports } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

const UpdatePhotoSchema = z.object({
  category: z.enum(['crop_health', 'boundary_marker', 'erosion', 'infrastructure_damage']).optional(),
  fieldNote: z.string().max(300).optional(),
  caption: z.string().optional(),
  finding: z.string().optional(),
  recommendation: z.string().optional(),
  status: z.enum(['pending', 'generated', 'flagged']).optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ photoId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { photoId } = await context.params;
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ photoId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { photoId } = await context.params;
}
