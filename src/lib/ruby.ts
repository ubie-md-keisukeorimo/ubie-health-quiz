export function escapeHtml(text: string) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function toRubyHtml(text: string) {
  if (!text) return "";
  const safe = escapeHtml(text);
  return safe.replace(/([\p{Script=Han}][^()]*?)\(([^()]+)\)/gu, (_m, kanji, ruby) => {
    return `<ruby>${kanji}<rt>${ruby}</rt></ruby>`;
  });
}
