// OMR scan upload. Real endpoint: POST /omr/scan (multipart: `sheet` = the photo or
// PDF, plus `testId` when the student chose an answer key) -> { scanId } (plan.md
// §5.12). Detection and scoring happen on the server; this mock only proves out the
// pick -> upload flow until that endpoint exists.
import { apiClient } from '@/api/client';
import { USE_MOCK_API } from '@/config/env';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export const uploadOmrSheet = async ({ sheet, testId }) => {
  if (!USE_MOCK_API) {
    // Web change from mobile: a browser FormData takes the Blob / File itself, not a
    // `{ uri, name, type }` object (the web pickers keep it as `blob` / `file`).
    const form = new FormData();
    form.append(
      'sheet',
      sheet.kind === 'pdf' ? sheet.file : sheet.blob,
      sheet.kind === 'pdf' ? sheet.name : 'omr-sheet.jpg',
    );
    if (testId) {
      form.append('testId', testId);
    }
    const { data } = await apiClient.post('/omr/scan', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }

  await delay(2800);
  return { scanId: `scan-${Date.now().toString(36)}` };
};
