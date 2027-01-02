// Puts the epadh.ai logo on every page of a downloaded PDF (top right corner, on a small
// white label so it reads on any page). The logo is drawn on a canvas from the same shapes
// as components/common/BrandLogo, so there is no image file to keep in step.
import { BRAND } from '@/config/brand';

// lucide "graduation-cap", on its 24 x 24 grid
const CAP_PATHS = [
  'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z',
  'M22 10v6',
  'M6 12.5V16a6 3 0 0 0 12 0v-3.5',
];
const LOGO_WIDTH = 460; // canvas pixels: sharp when printed
const LOGO_HEIGHT = 120;
const LABEL_WIDTH = 84; // PDF points on the page
const MARGIN = 10;

// PNG bytes of the logo.
export async function drawLogo() {
  const canvas = document.createElement('canvas');
  canvas.width = LOGO_WIDTH;
  canvas.height = LOGO_HEIGHT;
  const context = canvas.getContext('2d');

  context.save();
  context.translate(8, 8);
  context.scale(104 / 24, 104 / 24);
  context.strokeStyle = '#2563eb';
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  CAP_PATHS.forEach(path => context.stroke(new Path2D(path)));
  context.restore();

  const [name, suffix] = BRAND.name.split('.');
  context.font = '800 72px Inter, system-ui, sans-serif';
  context.textBaseline = 'middle';
  context.fillStyle = '#0f172a';
  context.fillText(name, 132, 64);
  context.fillStyle = '#2563eb';
  context.fillText(`.${suffix}`, 132 + context.measureText(name).width, 64);

  const blob = await new Promise(resolve =>
    canvas.toBlob(resolve, 'image/png'),
  );
  return new Uint8Array(await blob.arrayBuffer());
}

// `bytes` of a PDF and of a PNG logo in, the stamped PDF's bytes out. pdf-lib is large, so
// it is loaded only when something is downloaded.
export async function stampPdf(bytes, logoPng) {
  const { PDFDocument, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.load(bytes);
  const logo = await pdf.embedPng(logoPng);
  const height = (LABEL_WIDTH * logo.height) / logo.width;
  pdf.getPages().forEach(page => {
    const box = page.getCropBox();
    const x = box.x + box.width - LABEL_WIDTH - MARGIN;
    const y = box.y + box.height - height - MARGIN;
    page.drawRectangle({
      x: x - 3,
      y: y - 2,
      width: LABEL_WIDTH + 6,
      height: height + 4,
      color: rgb(1, 1, 1),
      opacity: 0.92,
    });
    page.drawImage(logo, { x, y, width: LABEL_WIDTH, height });
  });
  return pdf.save();
}
