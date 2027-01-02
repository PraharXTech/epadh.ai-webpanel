// Payment invoices and the history export, both built in the browser from the receipts.
import { BRAND, SUPPORT } from '@/config/brand';
import { drawLogo } from '@/features/material/services/brandPdf';
import { saveFile } from '@/utils/saveFile';

// The built-in PDF fonts have no rupee sign, so amounts are written as "INR 999".
const money = item => `${item.currency ?? 'INR'} ${item.amount}`;
const when = iso => new Date(iso).toLocaleString('en-IN');
const formatDay = iso =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const formatTime = iso =>
  new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

// A4 invoice: logo header, who it is billed to, the plan as a line item, and the total.
export async function downloadInvoice(item, customer) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(await drawLogo());

  const ink = rgb(0.06, 0.09, 0.16);
  const grey = rgb(0.39, 0.45, 0.55);
  const blue = rgb(0.15, 0.39, 0.92);
  const pale = rgb(0.94, 0.96, 1);
  const line = rgb(0.89, 0.91, 0.94);
  const LEFT = 48;
  const RIGHT = 547;

  // Characters the font cannot draw (a name in Hindi) are left out rather than failing.
  const safe = text => String(text).replace(/[^\x20-\x7e]/g, '');
  // `right` puts the end of the text at x.
  const write = (text, x, y, options = {}) => {
    const { used = font, size = 10, color = ink, right = false } = options;
    const value = safe(text);
    const width = used.widthOfTextAtSize(value, size);
    page.drawText(value, {
      x: right ? x - width : x,
      y,
      size,
      font: used,
      color,
    });
  };
  const box = (x, y, width, height, color) =>
    page.drawRectangle({ x, y, width, height, color });

  box(0, 830, 595, 12, blue);
  page.drawImage(logo, {
    x: LEFT - 4,
    y: 760,
    width: 150,
    height: (150 * logo.height) / logo.width,
  });
  write(BRAND.tagline, LEFT, 748, { color: grey, size: 9 });
  write('INVOICE', RIGHT, 775, {
    used: bold,
    size: 26,
    color: blue,
    right: true,
  });
  write(item.id, RIGHT, 757, { color: grey, size: 9, right: true });
  box(LEFT, 728, RIGHT - LEFT, 1, line);

  write('BILLED TO', LEFT, 700, { used: bold, size: 9, color: grey });
  write(customer?.name || 'Student', LEFT, 682, { used: bold, size: 13 });
  if (customer?.phone) {
    write(customer.phone, LEFT, 666, { color: grey });
  }

  const details = [
    ['Invoice date', formatDay(item.paidAt)],
    ['Payment time', formatTime(item.paidAt)],
    ['Status', 'PAID'],
  ];
  details.forEach(([label, value], i) => {
    const y = 700 - i * 18;
    write(label, 390, y, { color: grey });
    write(value, RIGHT, y, {
      used: bold,
      right: true,
      color: value === 'PAID' ? rgb(0.08, 0.5, 0.24) : ink,
    });
  });

  box(LEFT, 604, RIGHT - LEFT, 28, pale);
  const head = { used: bold, size: 9, color: blue };
  write('DESCRIPTION', LEFT + 12, 614, head);
  write('PERIOD', 360, 614, head);
  write('AMOUNT', RIGHT - 12, 614, { ...head, right: true });

  write(`${BRAND.name} ${item.planName}`, LEFT + 12, 580, {
    used: bold,
    size: 11,
  });
  write('Membership purchase', LEFT + 12, 565, { color: grey, size: 9 });
  write(/year/i.test(item.planName) ? '1 year' : '1 month', 360, 580);
  write(money(item), RIGHT - 12, 580, { right: true });
  box(LEFT, 548, RIGHT - LEFT, 1, line);

  box(330, 486, RIGHT - 330, 42, blue);
  const white = rgb(1, 1, 1);
  write('Total paid', 344, 502, { used: bold, size: 11, color: white });
  write(money(item), RIGHT - 14, 501, {
    used: bold,
    size: 15,
    color: white,
    right: true,
  });

  write('Thank you for learning with us!', LEFT, 430, {
    used: bold,
    size: 12,
  });
  write('Keep this invoice for your records.', LEFT, 413, { color: grey });

  box(LEFT, 84, RIGHT - LEFT, 1, line);
  write(`Questions about this payment? ${SUPPORT.email}`, LEFT, 64, {
    color: grey,
    size: 9,
  });
  write('This is a computer-generated invoice.', RIGHT, 64, {
    color: grey,
    size: 9,
    right: true,
  });

  saveFile(
    new Blob([await pdf.save()], { type: 'application/pdf' }),
    `invoice-${item.id}.pdf`,
  );
}

const csvCell = value => `"${String(value).replace(/"/g, '""')}"`;

export function exportHistory(items) {
  const rows = [
    ['Receipt ID', 'Plan', 'Date', 'Status', 'Amount', 'Currency'],
    ...items.map(i => [
      i.id,
      i.planName,
      when(i.paidAt),
      'Successful',
      i.amount,
      i.currency ?? 'INR',
    ]),
  ];
  const text = rows.map(r => r.map(csvCell).join(',')).join('\r\n');
  saveFile(
    new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8' }),
    'payment-history.csv',
  );
}
