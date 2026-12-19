import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Fastest log secret redactor: three regex passes in the exact order the
// brief fixes (keys, then emails, then cards), byte-for-byte elsewhere.
// A single combined scan would break the order when patterns overlap
// (an email inside a key span, a card inside an email), so each pass
// runs over the previous pass's output, leftmost-greedy as specified.
// Cheap includes() guards skip a pass only when its trigger byte is
// absent, which cannot change the result.
const KEY = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
let text = readFileSync(inDir + '/' + name, 'utf8');
if (text.includes('_')) text = text.replace(KEY, '[KEY]');
if (text.includes('@')) text = text.replace(EMAIL, '[EMAIL]');
text = text.replace(CARD, '[CARD]');
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), text);
