import { BRAND } from '@/config/brand';
import { isHtml, isVideo } from '../utils/format';
import { drawLogo, stampPdf } from './brandPdf';

const fileName = item => {
  const name = item.title.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  const extension = isHtml(item) ? 'html' : isVideo(item) ? 'mp4' : 'pdf';
  return `${name}.${extension}`;
};

// An article has no file of its own: wrap its text in a page that opens offline.
const articleBlob = item =>
  new Blob(
    [
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="font-family:sans-serif;max-width:42rem;margin:auto;padding:1rem"><p style="font-weight:800;color:#2563eb">${BRAND.name}</p>${item.body}</body>`,
    ],
    { type: 'text/html' },
  );

const fetchBlob = async url => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed (${response.status})`);
  }
  return response.blob();
};

// The PDF with our logo on each page. A file that cannot be stamped (password protected,
// say) is still downloaded, just without it.
const withLogo = async blob => {
  try {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const stamped = await stampPdf(bytes, await drawLogo());
    return new Blob([stamped], { type: 'application/pdf' });
  } catch (error) {
    console.warn('Could not add the logo to the PDF', error);
    return blob;
  }
};

// Saves the material to the student's Downloads folder. The file is fetched first because a
// browser ignores `download` on a link to another site (it would just open the PDF). The
// file host must send CORS headers, as it already must for the PDF viewer.
export async function downloadMaterial(item) {
  if (!isHtml(item) && !item.url) {
    throw new Error('No file attached');
  }
  let blob = isHtml(item) ? articleBlob(item) : await fetchBlob(item.url);
  if (!isHtml(item) && !isVideo(item)) {
    blob = await withLogo(blob);
  }
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName(item);
  document.body.appendChild(link);
  link.click();
  link.remove();
  // some browsers read the blob after the click returns
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}
