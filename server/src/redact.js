// Strips personal data from a question before it is sent to any AI provider.
// Free AI tiers may use prompts for training / human review, so we never send names,
// phone numbers, emails or CNIC numbers.
const PATTERNS = [
  // CNIC: 12345-1234567-1 or 13 digits
  [/\b\d{5}-?\d{7}-?\d\b/g, '[CNIC]'],
  // Emails
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]'],
  // Pakistani mobiles (+92 3xx..., 03xx-xxxxxxx) and generic long phone numbers
  [/(?:\+?92[\s-]?|0)3\d{2}[\s-]?\d{7}\b/g, '[PHONE]'],
  [/\+?\d[\d\s-]{9,}\d/g, '[PHONE]'],
  // "my name is X", "mera naam X hai", "I am X" (1-3 capitalised words)
  [/\b([Mm]y [Nn]ame is|[Mm]era [Nn]aa?m|[Mm]ain|I am|I'm|[Tt]his is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g, '$1 [NAME]'],
];

/** @param {string} text @param {string[]} [knownNames] names from the user's own account */
export function redact(text, knownNames = []) {
  if (!text) return '';
  let out = String(text);
  for (const name of knownNames.filter((n) => n && n.length > 2)) {
    for (const part of name.split(/\s+/).filter((p) => p.length > 2)) {
      out = out.replace(new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), '[NAME]');
    }
  }
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep);
  return out;
}
