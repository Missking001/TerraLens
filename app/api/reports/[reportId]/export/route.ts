import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { reports, photos, clients, reportVersions } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { generateReportPDF } from '@/lib/pdf/export';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from '@/lib/storage/client';
import { getDownloadPresignedUrl } from '@/lib/storage/upload';

export async function POST(
  req: NextRequest,
  { params }: { params: { reportId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  const { reportId } = params;

  try {
    // 1. Fetch full data
    const [report] = await db
      .select({
        reportId: reports.reportId,
        title: reports.title,
        template: reports.template,
        surveyDate: reports.surveyDate,
        summary: reports.summary,
        closingRemarks: reports.closingRemarks,
        status: reports.status,
        version: reports.version,
        clientName: clients.clientName,
      })
      .from(reports)
      .innerJoin(clients, eq(reports.clientId, clients.clientId))
      .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Report not found' } },
        { status: 404 }
      );
    }

    const allPhotos = await db
      .select()
      .from(photos)
      .where(eq(photos.reportId, reportId))
      .orderBy(photos.sortOrder);

    // 2. Generate PDF
    const pdfBuffer = await generateReportPDF(report as any, allPhotos as any);

    // 3. Upload to S3
    const nextVersion = (report.version || 1);
    const s3Key = `reports/${reportId}/exports/v${nextVersion}/report-v${nextVersion}.pdf`;

    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: s3Key,
      Body: pdfBuffer,
      ContentType: 'application/pdf',
    }));

    // 4. Create version record & update report
    await db.transaction(async (tx) => {
      await tx.insert(reportVersions).values({
        reportId,
        versionNumber: nextVersion,
        snapshotJson: { report, photos: allPhotos },
        pdfUrl: s3Key,
      });

      await tx.update(reports).set({
        status: 'exported',
        exportedAt: new Date(),
        version: nextVersion + 1,
      }).where(eq(reports.reportId, reportId));
    });

    // 5. Get presigned download URL
    const downloadUrl = await getDownloadPresignedUrl(s3Key, 900); // 15 mins

    return NextResponse.json({
      success: true,
      data: {
        pdfUrl: downloadUrl,
        version: nextVersion
      }
    });
  } catch (error) {
    console.error('[POST /api/reports/[id]/export]', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to export report' } },
      { status: 500 }
    );
  }
}
