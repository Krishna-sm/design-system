import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { Icons as WebIcons } from '../../web/src/components/Icons.tsx';

type ParsedIconSpec = {
  glyph: string;
  actions: string[];
  description: string;
};

const packageRoot = resolve(import.meta.dirname, '..');
const repoRoot = resolve(packageRoot, '../..');
const webIconsPath = resolve(repoRoot, 'packages/web/src/components/Icons.tsx');
const nativeIconsPath = resolve(repoRoot, 'packages/native/src/components/Icons.tsx');
const webDtsPath = resolve(
  repoRoot,
  'packages/web/node_modules/lucide-react/dist/lucide-react.d.ts'
);
const nativeDtsPath = resolve(
  repoRoot,
  'packages/native/node_modules/lucide-react-native/dist/types/lucide-react-native.d.ts'
);

function unwrapExpression(expr: ts.Expression): ts.Expression {
  let current = expr;
  while (
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isParenthesizedExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function getPropertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text;
  return null;
}

function parseIconRegistryFile(filePath: string): {
  specs: Record<string, ParsedIconSpec>;
  exportedNames: string[];
} {
  const sourceText = readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  const specs: Record<string, ParsedIconSpec> = {};
  const exportedNames: string[] = [];

  for (const statement of sourceFile.statements) {
    const isExported =
      ts.canHaveModifiers(statement) &&
      (ts.getModifiers(statement)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false);

    if (isExported && ts.isVariableStatement(statement)) {
      for (const decl of statement.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) exportedNames.push(decl.name.text);
      }
    } else if (isExported && ts.isFunctionDeclaration(statement) && statement.name) {
      exportedNames.push(statement.name.text);
    } else if (
      ts.isExportDeclaration(statement) &&
      !statement.isTypeOnly &&
      statement.exportClause &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const spec of statement.exportClause.elements) {
        if (!spec.isTypeOnly) exportedNames.push(spec.name.text);
      }
    } else if (ts.isExportAssignment(statement)) {
      exportedNames.push('default');
    }

    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== 'ICON_SPECS' || !decl.initializer) {
        continue;
      }
      expect(isExported).toBe(false);

      const obj = unwrapExpression(decl.initializer);
      if (!ts.isObjectLiteralExpression(obj)) {
        throw new Error(`Expected ICON_SPECS in ${filePath} to be an object literal.`);
      }

      for (const prop of obj.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        const iconName = getPropertyName(prop.name);
        if (!iconName || !ts.isObjectLiteralExpression(prop.initializer)) continue;

        let glyph = '';
        let description = '';
        const actions: string[] = [];

        for (const field of prop.initializer.properties) {
          if (!ts.isPropertyAssignment(field)) continue;
          const fieldName = getPropertyName(field.name);
          if (fieldName === 'glyph' && ts.isIdentifier(field.initializer)) {
            glyph = field.initializer.text;
          } else if (fieldName === 'description' && ts.isStringLiteral(field.initializer)) {
            description = field.initializer.text;
          } else if (fieldName === 'actions' && ts.isArrayLiteralExpression(field.initializer)) {
            for (const item of field.initializer.elements) {
              if (ts.isStringLiteral(item)) actions.push(item.text);
            }
          }
        }

        specs[iconName] = { glyph, actions, description };
      }
    }
  }

  return { specs, exportedNames };
}

function assertLucideGlyphsValid(dtsPath: string, glyphs: Iterable<string>, packageLabel: string) {
  const dts = readFileSync(dtsPath, 'utf8');
  for (const glyph of glyphs) {
    const decl = `declare const ${glyph}: LucideIcon;`;
    const idx = dts.indexOf(decl);
    expect(idx, `${glyph} missing from ${packageLabel}`).toBeGreaterThan(-1);
    const commentStart = dts.lastIndexOf('/**', idx);
    const commentBlock = commentStart >= 0 ? dts.slice(commentStart, idx) : '';
    expect(commentBlock, `${glyph} is @deprecated in ${packageLabel}`).not.toContain('@deprecated');
  }
}

describe('icon registry parity', () => {
  const webParsed = parseIconRegistryFile(webIconsPath);
  const nativeParsed = parseIconRegistryFile(nativeIconsPath);
  const webKeys = Object.keys(webParsed.specs).sort();
  const nativeKeys = Object.keys(nativeParsed.specs).sort();

  it('keeps ICON_SPECS unexported and freezes runtime Icons objects', () => {
    expect(webParsed.exportedNames).toEqual(['Icons']);
    expect(nativeParsed.exportedNames).toEqual([
      'DEFAULT_ICON_SIZE',
      'resolveIconColor',
      'Icon',
      'Icons',
    ]);
    expect(Object.isFrozen(WebIcons)).toBe(true);
  });

  it('keeps identical icon keys and metadata between web and native registries', () => {
    expect(webKeys.length).toBeGreaterThan(0);
    expect(nativeKeys).toEqual(webKeys);
    expect(Object.keys(WebIcons).sort()).toEqual(webKeys);

    for (const key of webKeys) {
      const webSpec = webParsed.specs[key];
      const nativeSpec = nativeParsed.specs[key];
      expect(webSpec).toBeDefined();
      expect(nativeSpec).toEqual(webSpec);
      expect(WebIcons[key as keyof typeof WebIcons].displayName).toBe(`Icons.${key}`);
      expect(webSpec?.glyph.length).toBeGreaterThan(0);
      expect(webSpec?.actions.length).toBeGreaterThan(0);
      for (const action of webSpec?.actions ?? []) {
        expect(action.trim().length).toBeGreaterThan(0);
      }
      expect(webSpec?.description.trim().length).toBeGreaterThan(0);
    }
  });

  it('backs every entry with a non-deprecated Lucide v1.x glyph on web and native', () => {
    const glyphs = Object.values(webParsed.specs).map((spec) => spec.glyph);
    assertLucideGlyphsValid(webDtsPath, glyphs, 'lucide-react');
    assertLucideGlyphsValid(nativeDtsPath, glyphs, 'lucide-react-native');
  });
});
