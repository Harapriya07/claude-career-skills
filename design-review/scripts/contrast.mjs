#!/usr/bin/env node
// WCAG 2.x contrast ratio between two opaque hex colours, with the pass/fail
// threshold for the text size given.
//
//   node contrast.mjs "#767676" "#ffffff"
//   node contrast.mjs "#595959" "#fff" --size 18.66 --weight bold
//   node contrast.mjs "#0e5f64" "#ffffff" --non-text
//
// Alpha colours are rejected: composite them over their real backdrop first
// (text-contrast.js does this for Figma layers), or a guessed backdrop fakes the result.

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const colours = args.filter((a, i) => !a.startsWith('--') && !['--size', '--weight'].includes(args[i - 1]));

if (colours.length !== 2 || args.includes('-h') || args.includes('--help')) {
  console.log(`Usage: node contrast.mjs <hex> <hex> [--size <px>] [--weight normal|bold] [--non-text]

  --size <px>    Rendered text size in CSS px. Omit it and the stricter
                 normal-text threshold (4.5:1) is used.
  --weight <w>   normal | bold (default normal)
  --non-text     Use the 3:1 non-text threshold (SC 1.4.11)`);
  process.exit(colours.length === 2 ? 0 : 1);
}

function parse(hex) {
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) {
    console.error(`Not an opaque hex colour: ${hex}`);
    process.exit(1);
  }
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

const channel = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

const [l1, l2] = colours.map((c) => luminance(parse(c))).sort((a, b) => b - a);
const ratio = (l1 + 0.05) / (l2 + 0.05);

const size = Number(flag('--size'));
const bold = flag('--weight') === 'bold';
// Large text: at least 24px, or at least 18.66px (14pt) bold.
const large = size >= 24 || (bold && size >= 18.66);

let threshold, label;
if (args.includes('--non-text')) [threshold, label] = [3, 'non-text, SC 1.4.11'];
else if (large) [threshold, label] = [3, 'large text, SC 1.4.3'];
else [threshold, label] = [4.5, `normal text${size ? '' : ' (no --size given)'}, SC 1.4.3`];

const shown = Math.floor(ratio * 100) / 100; // truncate, so 4.499 never shows as a pass
console.log(`${colours[0]} on ${colours[1]}: ${shown.toFixed(2)}:1, needs ${threshold}:1 (${label}) → ${ratio >= threshold ? 'PASS' : 'FAIL'}`);
