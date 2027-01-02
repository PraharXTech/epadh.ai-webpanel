// Hands a Blob to the browser as a download.
export function saveFile(blob, name) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // some browsers read the blob after the click returns
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}
