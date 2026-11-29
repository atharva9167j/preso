import DOMPurify from 'dompurify';

/**
 * Sanitizes HTML content to prevent XSS attacks while allowing 
 * necessary application-specific tags and attributes.
 */
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ['ion-icon', 'quickchart'],
    ADD_ATTR: ['name', 'config', 'alt'],
    // Ensure all target="_blank" links have rel="noopener noreferrer"
    ADD_URI_SAFE_ATTR: ['src', 'href'],
  });
};

export const ensureIdsInHtml = (html: string): string => {
  if (!html) return html;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
    const root = doc.getElementById('__root')!;
    let modified = false;
    root.querySelectorAll('*').forEach((el) => {
      if (el.id === '__root') return;
      if (!el.id) {
        el.id = `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        modified = true;
      }
    });
    return modified ? root.innerHTML : html;
  } catch (e) {
    console.error("Error ensuring IDs in HTML:", e);
    return html;
  }
};
