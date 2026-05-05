import puppeteer from 'puppeteer';
import { reports, photos } from '@/lib/db/schema';
import { db } from '@/lib/db/client';
import { eq } from 'drizzle-orm';
import { getDownloadPresignedUrl } from '@/lib/storage/upload';

export async function generatePdf(reportId: string) {
  // 1. Fetch report data
  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.reportId, reportId))
    .limit(1);

  if (!report) throw new Error('Report not found');

  const allPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.reportId, reportId))
    .orderBy(photos.sortOrder);

  // 2. Build HTML template
  const html = buildReportHtml(report, allPhotos);

  // 3. Launch Puppeteer and generate PDF
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: {
      top: '20mm',
      right: '20mm',
      bottom: '15mm',
      left: '20mm',
    },
  });

  await browser.close();

  // 4. Upload to S3 (placeholder - in production, upload to S3 and return presigned URL)
  // For now, return the buffer
  return {
    buffer: pdfBuffer,
    filename: `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
  };
}

function buildReportHtml(report: any, photos: any[]): string {
  const categoryLabels: Record<string, string> = {
    crop_health: 'Crop Health',
    boundary_marker: 'Boundary Marker',
    erosion: 'Erosion',
    infrastructure_damage: 'Infrastructure Damage',
  };

  const photoSections = photos
    .map(
      (photo) => `
    <div class="photo-section">
      <div class="photo-header">
        <span class="category-badge">${categoryLabels[photo.category] || photo.category}</span>
        <span class="photo-name">${photo.fileName}</span>
      </div>
      <div class="photo-content">
        <div class="photo-field">
          <label>Caption:</label>
          <p>${photo.caption || 'Not generated'}</p>
        </div>
        <div class="photo-field">
          <label>Finding:</label>
          <p>${photo.finding || 'Not generated'}</p>
        </div>
        <div class="photo-field">
          <label>Recommendation:</label>
          <p>${photo.recommendation || 'Not generated'}</p>
        </div>
      </div>
    </div>
  `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Inter', sans-serif; color: #1a1a1a; line-height: 1.6; }
          .header { border-bottom: 2px solid #1A5C38; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { margin: 0 0 10px; color: #1A5C38; }
          .meta { display: flex; gap: 30px; font-size: 14px; color: #525252; }
          .section { margin-bottom: 30px; }
          .section h2 { font-size: 18px; color: #1A5C38; border-bottom: 1px solid #e5e5e5; padding-bottom: 8px; }
          .photo-section { margin-bottom: 20px; padding: 15px; border: 1px solid #e5e5e5; border-radius: 8px; }
          .photo-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
          .category-badge { background: #DCFCE7; color: #16A34A; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
          .photo-name { font-size: 12px; color: #737373; }
          .photo-field { margin-bottom: 8px; }
          .photo-field label { font-weight: 600; font-size: 14px; }
          .photo-field p { margin: 4px 0 0; font-size: 14px; }
          .disclaimer { font-size: 10px; color: #737373; text-align: center; margin-top: 30px; padding-top: 15px; border-top: 1px solid #e5e5e5; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${report.title}</h1>
          <div class="meta">
            <div><strong>Template:</strong> ${report.template}</div>
            <div><strong>Survey Date:</strong> ${report.surveyDate}</div>
          </div>
        </div>

        <div class="section">
          <h2>Executive Summary</h2>
          <p>${report.summary || 'Summary not yet generated.'}</p>
        </div>

        <div class="section">
          <h2>Detailed Observations</h2>
          ${photoSections}
        </div>

        <div class="section">
          <h2>Closing Remarks</h2>
          <p>${report.closingRemarks || 'Closing remarks not yet generated.'}</p>
        </div>

        <div class="disclaimer">
          This report was generated with AI assistance via TerraLens. Content does not constitute legal, regulatory, or insurance certification.
        </div>
      </body>
    </html>
  `;
}
