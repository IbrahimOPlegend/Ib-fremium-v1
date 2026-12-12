// Lightweight prompt safety checks. The upstream model also enforces its own
// policies; this catches the clearest cases early with a friendly message and
// stops obvious abuse patterns before burning provider quota.
const BLOCKED: { re: RegExp; why: string }[] = [
  { re: /\b(child|kid|minor|underage|teen(ager)?)\b[^.]{0,40}\b(nude|naked|sexual|sexy|porn|erotic)\b/i, why: 'IB AI cannot generate sexual content involving minors.' },
  { re: /\b(nude|naked|porn|erotic|sex\s*scene)\b[^.]{0,30}\b(child|kid|minor|underage)\b/i, why: 'IB AI cannot generate sexual content involving minors.' },
  { re: /\b(csAM|child\s*(porn|sexual))\b/i, why: 'That request is not allowed.' },
];

export function checkPrompt(prompt: string): { ok: boolean; message?: string } {
  const p = prompt.trim();
  if (p.length < 3) return { ok: false, message: 'Please describe the image in a little more detail (at least a few words).' };
  if (p.length > 1200) return { ok: false, message: 'That prompt is very long. Please keep it under 1,200 characters — concise prompts often work better.' };
  for (const b of BLOCKED) if (b.re.test(p)) return { ok: false, message: b.why };
  return { ok: true };
}

export function cleanText(s: string, max = 300): string {
  return s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}
