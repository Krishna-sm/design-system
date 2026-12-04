import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  generatePaletteCss,
  generateThemesCss,
  generateTokensCss,
} from '../src/build/build-web.ts';

const packageRoot = resolve(import.meta.dirname, '..');
const webStylesDir = resolve(packageRoot, '../web/src/styles');
const templatePath = resolve(packageRoot, 'src/templates/tokens.static.css');

describe('web CSS parity', () => {
  it('keeps packages/web/src/styles/palette.css in sync with @base-ds/tokens', () => {
    const actual = readFileSync(resolve(webStylesDir, 'palette.css'), 'utf8');
    expect(actual).toBe(generatePaletteCss());
  });

  it('keeps packages/web/src/styles/themes.css in sync with @base-ds/tokens', () => {
    const actual = readFileSync(resolve(webStylesDir, 'themes.css'), 'utf8');
    expect(actual).toBe(generateThemesCss());
  });

  it('keeps packages/web/src/styles/tokens.css in sync with @base-ds/tokens', () => {
    const templateCss = readFileSync(templatePath, 'utf8');
    const actual = readFileSync(resolve(webStylesDir, 'tokens.css'), 'utf8');
    expect(actual).toBe(generateTokensCss(templateCss));
  });
});
