// QCaster "Make art" intent (Claude, 2026-11-28). A plain rule run in the page before any /api/qcaster call, so an art
// request costs no Workers AI at all: it opens the Texel card instead of a chat turn. Questions about art ("how do I
// change my token image?") stay questions. Returns null or {prompt, style, count, ticker}.
const NOUN = '(?:art(?:work)?|images?|pictures?|pics?|logos?|icons?|pfps?|avatars?|illustrations?|drawings?|emblems?|mascots?|stickers?|graphics?)';
const VERB = '(?:make|create|generate|draw|design|render|paint|sketch|do|give|get|need|want|build)';
const ASK = new RegExp('\\b' + VERB + '\\b(?:\\s+(?:me|us|my token|for me))?\\s+(?:(?:a|an|the|some|one|two|three|four|[1-4]|new|cool|nice|good|great|fresh)\\s+)*(?:[\\w$-]+\\s+){0,3}?' + NOUN + '\\b', 'i');
const BARE = new RegExp('^(?:(?:a|an|the|some|new)\\s+)?(?:[\\w$-]+\\s+){0,2}?' + NOUN + '\\s+(?:for|of)\\b', 'i');
// Question words that mean "explain", unless the sentence is a polite request ("can you make…").
const QUESTION = /^(?:how|what|why|where|when|which|who|is|are|does|do|did|should|will it|whats|what's)\b/i;
const POLITE = /^(?:(?:please|pls|hey|yo|ok|okay)[,\s]+)*(?:(?:can|could|would|will)\s+(?:you|u|qcaster)|i\s+(?:want|need|would like|'d like)|let'?s|help me)\b/i;
const NOT = /\b(?:upload|uploaded|change|replace|remove|delete|size|format|dimensions?|resolution|requirements?|where is|missing|broken|not showing|doesn'?t show)\b/i;
const NUM = {one: 1, two: 2, three: 3, four: 4, a: 1, an: 1};
const STYLE = [[/\bpixel/i, 'pixel'], [/\bnoir\b|black and white|\bb&w\b/i, 'noir'], [/\b3d\b|\brender(ed)?\b/i, 'render'], [/\blogo\b|\bemblem\b|\bicon\b/i, 'logo']];

export function artIntent(text) {
 const t = String(text || '').replace(/\s+/g, ' ').trim();
 if (t.length < 3 || t.length > 400) return null;
 const polite = POLITE.test(t);
 if (!polite && QUESTION.test(t)) return null;
 if (NOT.test(t) && !/\b(?:make|create|generate|draw)\b/i.test(t)) return null;
 if (!ASK.test(t) && !BARE.test(t)) return null;
 const style = (STYLE.find(([re]) => re.test(t)) || [null, 'logo'])[1];
 const n = new RegExp('\\b([1-4]|one|two|three|four)\\s+(?:[\\w-]+\\s+){0,2}?' + NOUN, 'i').exec(t);
 const count = n ? Math.max(1, Math.min(4, NUM[n[1].toLowerCase()] || Number(n[1]))) : 1;
 const ticker = (/\$([A-Za-z0-9]{1,10})\b/.exec(t) || [])[1]?.toUpperCase() || '';
 return {prompt: subject(t, ticker), style, count, ticker};
}

// What the image should show: the words after "of" / "for" / the noun, without the request around them.
function subject(t, ticker) {
 let s = t.replace(/[?!.]+$/, '');
 const m = new RegExp('\\b' + NOUN + '\\b\\s*(?:(?:of|for|showing|with|that shows|:)\\s+)?(.*)$', 'i').exec(s);
 s = m ? m[1] : '';
 s = s.replace(/^(?:my|our)\s+(?:token|coin|project|launch)\b\s*/i, '')
  .replace(/^(?:a|an|the)\s+(?=(?:token|coin)\b)/i, '')
  .replace(/^(?:token|coin)\s*/i, '').replace(/^(?:called|named)\s+/i, '')
  .replace(/\bplease\b/gi, '').replace(/\s+/g, ' ').trim();
 if (ticker) s = s.replace(new RegExp('\\$' + ticker + '\\b', 'i'), ticker);
 if (!s && ticker) s = ticker;
 return s.slice(0, 200);
}
