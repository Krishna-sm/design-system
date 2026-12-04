import { resolve } from 'node:path';
import { buildNativeTokens } from './build-native.ts';
import { buildWebCss } from './build-web.ts';

const packageRoot = resolve(import.meta.dirname, '../..');
const repoRoot = resolve(packageRoot, '../..');

await Promise.all([
  buildWebCss({
    webStylesDir: resolve(repoRoot, 'packages/web/src/styles'),
    templatePath: resolve(packageRoot, 'src/templates/tokens.static.css'),
  }),
  buildNativeTokens(resolve(packageRoot, 'src/generated/tokens.native.ts')),
]);

console.log('Built @base-ds/tokens web CSS and native tokens.');
