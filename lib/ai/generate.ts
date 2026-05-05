import Anthropic from '@anthropic-ai/sdk';
import { VagueNoteError, GenerationError } from '../errors';
import type { CategoryTag, ReportTemplate } from '@/types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const SYSTEM_PROMPT = `You are TerraLens, an expert AI drone survey analyst. 
Your task is to generate professional report content based on drone photos, field notes, and categories.
Calibrate your tone based on the industry template:
- Agriculture: Practical, focused on crop yields and land health.
- Construction: Technical, focused on site progress and structural integrity.
- Environmental: Scientific, focused on ecological impact and terrain changes.

Return ONLY a JSON object with the following fields:
{
  "caption": "A concise description of the photo",
  "finding": "What was discovered/observed in detail",
  "recommendation": "A professional actionable advice"
}

If the field note is too vague or insufficient to provide a professional finding, 
return a JSON with an "error" field containing a question to clarify the observation:
{ "error": "Could you clarify the extent of the damage observed?" }`;

export async function generatePhotoContent(
  fieldNote: string,
  category: CategoryTag,
  template: ReportTemplate,
  reportContext: { clientName: string; surveyDate: string }
): Promise<{ caption: string; finding: string; recommendation: string }> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Template: ${template}
Client: ${reportContext.clientName}
Date: ${reportContext.surveyDate}
Category: ${category}
Field Note: ${fieldNote}`,
        },
      ],
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed = JSON.parse(content);

    if (parsed.error) {
      throw new VagueNoteError('', parsed.error);
    }

    return parsed;
  } catch (error) {
    if (error instanceof VagueNoteError) throw error;
    console.error('[AI Photo Generation Error]', error);
    throw new GenerationError('Failed to generate photo content');
  }
}

export async function generateReportSummary(
  findings: string[],
  template: ReportTemplate,
  reportContext: { clientName: string; surveyDate: string; photoCount: number }
): Promise<{ summary: string; closingRemarks: string }> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 1024,
      system: `You are TerraLens AI. Generate a summary and closing remarks for a drone survey report.
Return ONLY JSON: { "summary": "...", "closingRemarks": "..." }`,
      messages: [
        {
          role: 'user',
          content: `Template: ${template}
Client: ${reportContext.clientName}
Survey Date: ${reportContext.surveyDate}
Number of Observations: ${reportContext.photoCount}
Findings:
${findings.join('\n- ')}`,
        },
      ],
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '';
    return JSON.parse(content);
  } catch (error) {
    console.error('[AI Summary Generation Error]', error);
    throw new GenerationError('Failed to generate report summary');
  }
}
