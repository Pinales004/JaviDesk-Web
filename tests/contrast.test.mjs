import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ok } from 'node:assert/strict';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const colors = Object.fromEntries(
  [...css.matchAll(/--([\w-]+):\s*#([\da-f]{6});/gi)].map(([, name, hex]) => [name, hex])
);

// Luminancia relativa de colores sRGB opacos según WCAG 2.2.
function luminance(name) {
  const [r, g, b] = colors[name].match(/../g).map(hex => {
    const c = parseInt(hex, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function check(a, b, minimum) {
  const x = luminance(a), y = luminance(b);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  test(`${a} / ${b} = ${ratio.toFixed(2)}:1`, () => ok(ratio >= minimum));
}

for (const background of ['bg', 'surface', 'raised']) {
  for (const text of ['ink', 'muted', 'accent', 'error', 'ok']) check(text, background, 4.5);
  check('hover', background, 3);
}
for (const background of ['bg', 'surface']) check('field', background, 3);
for (const background of ['accent', 'hover']) check('on-accent', background, 4.5);
