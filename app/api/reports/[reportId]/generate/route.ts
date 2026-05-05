import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { reports, photos, clients } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { generatePhotoContent, generateReportSummary } from '@/lib/ai/generate';
import { VagueNoteError } from '@/lib/errors';
import { generationRateLimit } from '@/lib/ratelimit';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return new Response(JSON.stringify({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }), { status: 401 });
  }

  // Rate Limiting — skip in development if no Redis
  if (generationRateLimit) {
    const { success } = await generationRateLimit.limit(session.user.email);
    if (!success) {
      return new Response(JSON.stringify({ success: false, error: { code: 'RATE_LIMITED', message: '10 requests per hour exceeded' } }), { status: 429 });
    }
  }

  const { reportId } = await context.params;

  // Verify ownership and get context
  const [report] = await db
    .select({
      reportId: reports.reportId,
      template: reports.template,
      surveyDate: reports.surveyDate,
      clientName: clients.clientName,
    })
    .from(reports)
    .innerJoin(clients, eq(reports.clientId, clients.clientId))
    .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
    .limit(1);

  if (!report) {
    return new Response(JSON.stringify({ success: false, error: { code: 'NOT_FOUND', message: 'Report not found' } }), { status: 404 });
  }

  const allPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.reportId, reportId))
    .orderBy(photos.sortOrder);

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: any) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const findings: string[] = [];

        for (let i = 0; i < allPhotos.length; i++) {
          const photo = allPhotos[i];
          sendEvent('photo_start', { photoId: photo.photoId, index: i, total: allPhotos.length });

          try {
            if (!photo.category) {
               throw new Error('Photo category missing');
            }

            const aiContent = await generatePhotoContent(
              photo.fieldNote || '',
              photo.category as any,
              report.template as any,
              { clientName: report.clientName, surveyDate: report.surveyDate }
            );

            await db.update(photos).set({
              caption: aiContent.caption,
              finding: aiContent.finding,
              recommendation: aiContent.recommendation,
              status: 'generated',
            }).where(eq(photos.photoId, photo.photoId));

            findings.push(aiContent.finding);
            sendEvent('photo_done', { photoId: photo.photoId, ...aiContent });
          } catch (err) {
            if (err instanceof VagueNoteError) {
              await db.update(photos).set({ status: 'flagged' }).where(eq(photos.photoId, photo.photoId));
              sendEvent('photo_flagged', { photoId: photo.photoId, question: err.question });
            } else {
              throw err;
            }
          }
        }

        // Generate Summary
        const summaryContent = await generateReportSummary(
          findings,
          report.template as any,
          { clientName: report.clientName, surveyDate: report.surveyDate, photoCount: allPhotos.length }
        );

        await db.update(reports).set({
          summary: summaryContent.summary,
          closingRemarks: summaryContent.closingRemarks,
          status: 'generated',
        }).where(eq(reports.reportId, reportId));

        sendEvent('summary_done', summaryContent);
        sendEvent('complete', { reportId });
        controller.close();
      } catch (err) {
        console.error('[SSE Generation Error]', err);
        sendEvent('error', { message: (err as Error).message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
