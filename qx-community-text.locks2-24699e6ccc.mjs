// Match the stored text before signing, publishing or checking a saved result.
export function normalizeCommunityText(input) {
  return String(input).normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, ' ')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\u200e\u200f\u200b-\u200d\u2060\ufeff\u00ad]/g, '')
    .replace(/\p{M}{4,}/gu, run => [...run].slice(0, 3).join(''))
    .replace(/ +$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/ {4,}/g, ' ').trim();
}
