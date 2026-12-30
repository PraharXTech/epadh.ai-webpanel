// Web replacement for the mobile @react-native-documents/picker wrapper. Same export, so the
// OMR scanner does not know the difference: the browser's file chooser, limited to PDFs.
// Used to upload an OMR sheet that already exists as a PDF (mobile plan.md 5.12).
import { pickFile } from './filePicker';

// The File -> the shape the mobile picker returned, plus the File itself for the upload
// (a blob: URL cannot be sent in a FormData on the web). Also used by drag-and-drop.
export const pdfFromFile = file => ({
  uri: URL.createObjectURL(file),
  name: file.name || 'omr-sheet.pdf',
  size: file.size ?? null,
  mime: file.type || 'application/pdf',
  file,
});

// Resolves to null when the student backs out (not an error).
export const pickPdf = async () => {
  const file = await pickFile({ accept: 'application/pdf' });
  return file ? pdfFromFile(file) : null;
};
