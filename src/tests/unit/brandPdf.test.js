import { PDFDocument } from 'pdf-lib';
import { stampPdf } from '@/features/material/services/brandPdf';

// a 1 x 1 PNG standing in for the drawn logo
const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpaHgAAAABJRU5ErkJggg==',
  ),
  c => c.charCodeAt(0),
);

describe('stampPdf', () => {
  it('returns a PDF with the same pages, now carrying the logo', async () => {
    const source = await PDFDocument.create();
    source.addPage([300, 400]);
    source.addPage([300, 400]);
    const original = await source.save();

    const stamped = await stampPdf(original, PNG);

    const result = await PDFDocument.load(stamped);
    expect(result.getPageCount()).toBe(2);
    expect(stamped.length).toBeGreaterThan(original.length);
  });

  it('rejects a file that is not a PDF', async () => {
    await expect(stampPdf(new Uint8Array([1, 2, 3]), PNG)).rejects.toThrow();
  });
});
