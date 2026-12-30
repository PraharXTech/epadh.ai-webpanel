// Hands a non-web link (mailto:, tel:) to the browser, which passes it to the right app.
// One place for it, so tests can replace it (jsdom cannot follow such links).
export const openUrl = url => {
  window.location.href = url;
};
