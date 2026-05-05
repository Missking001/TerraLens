import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { photos } from '@/lib/db/schema';
import { getUploadPresignedUrl } from '@/lib/storage/upload';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const UploadPhotoSchema = z.object({
  reportId: z.string().uuid(),
  fileName: z.string().min(1),
  fileSize: z.number().max(10 * 1024 * 1024), // 10MB
  contentType: z.string().startsWith('image/'),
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
    const parsed = UploadPhotoSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten().fieldErrors } },
        { status: 400 }
      );
    }

    const photoId = uuidv4();
    const { url, key } = await getUploadPresignedUrl(
      parsed.data.reportId,
      photoId,
      parsed.data.fileName,
      parsed.data.contentType
    );

    // Create record in DB
    const [photoRecord] = await db.insert(photos).values({
      photoId,
      reportId: parsed.data.reportId,
      fileName: parsed.data.fileName,
      fileSize: parsed.data.fileSize,
      fileUrl: key, // Store the S3 key, not the presigned URL
      status: 'pending',
    }).returning();

    return NextResponse.json({
      success: true,
      data: {
        uploadUrl: url,
        photo: photoRecord
      }
    });
  } catch (error) {
    console.error('[POST /api/photos]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to initiate upload' } },
      { status: 500 }
    );
  }
}
