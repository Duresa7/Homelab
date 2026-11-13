import { describe, expect, test } from 'bun:test';

const palette = await Bun.file('src/pages/login/_palette.scss').text();
const themes = await Bun.file('src/styles/themes.scss').text();
const veil = await Bun.file('src/components/common/LoginRevealVeil.scss').text();

/** Collect the literal hex custom properties declared directly in one theme block. */
const themeTokens = (selector: string): Record<string, string> => {
  const start = themes.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`theme block ${selector} not found`);
  const body = themes.slice(start, themes.indexOf('\n}', start));
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((match) => [match[1], match[2]])
  );
};

const hexToRgb = (hex: string) => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
};

const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const light = themeTokens(':root');
const dark = { ...light, ...themeTokens("[data-theme='dark']") };

describe('login palette', () => {
  test('derives every login token from the shared theme tokens', () => {
    const declarations = [...palette.matchAll(/--(login-[\w-]+):\s*([^;]+);/g)];
    expect(declarations.length).toBeGreaterThan(10);
    for (const [, , value] of declarations) {
      expect(value).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    }
  });

  test('the transition veil uses the page background token', () => {
    expect(veil).toContain('background: var(--bg-secondary);');
    expect(veil).not.toMatch(/#[0-9a-f]{6}\b/i);
  });
});

describe('theme tokens', () => {
  for (const [name, set] of [
    ['light', light],
    ['dark', dark],
  ] as const) {
    const backgrounds = [set['bg-secondary'], set['bg-primary']];

    test(`${name}: primary and secondary text meet WCAG AA (4.5:1) on page and surface`, () => {
      for (const bg of backgrounds) {
        expect(contrast(set['text-primary'], bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(set['text-secondary'], bg)).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`${name}: tertiary text and the accent stay legible (3:1)`, () => {
      for (const bg of backgrounds) {
        expect(contrast(set['text-tertiary'], bg)).toBeGreaterThanOrEqual(3);
        expect(contrast(set['primary-color'], bg)).toBeGreaterThanOrEqual(3);
      }
    });

    test(`${name}: ink buttons are high contrast (7:1)`, () => {
      expect(contrast(set['ink-contrast'], set['ink'])).toBeGreaterThanOrEqual(7);
    });
  }

  test('light and dark declare the same literal colour tokens', () => {
    const lightKeys = Object.keys(themeTokens(':root')).sort();
    const darkKeys = Object.keys(themeTokens("[data-theme='dark']")).sort();
    expect(darkKeys).toEqual(lightKeys);
  });
});
