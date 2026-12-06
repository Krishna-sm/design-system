const WEB_SOURCE = 'lucide-react';
const NATIVE_SOURCE = 'lucide-react-native';

const MESSAGES = {
  [WEB_SOURCE]:
    "Do not import from 'lucide-react' outside `packages/web/src/components/Icons.tsx` — import `Icons` (`<Icons.[Name] />`) from '@base-ds/web/components/Icons' instead.",
  [NATIVE_SOURCE]:
    "Do not import from 'lucide-react-native' outside `packages/native/src/components/Icons.tsx` — import `Icons` (`<Icons.[Name] />`) from '@base-ds/native/components/Icons' instead.",
};

function matchIconSource(source) {
  if (typeof source !== 'string') return null;
  if (source === WEB_SOURCE || source.startsWith(`${WEB_SOURCE}/`)) return WEB_SOURCE;
  if (source === NATIVE_SOURCE || source.startsWith(`${NATIVE_SOURCE}/`)) return NATIVE_SOURCE;
  return null;
}

function getStaticString(node) {
  if (!node) return null;
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (
    node.type === 'TemplateLiteral' &&
    node.expressions.length === 0 &&
    node.quasis.length === 1
  ) {
    return node.quasis[0]?.value?.cooked ?? null;
  }
  return null;
}

function isAllowed(filename, sourceKind) {
  if (!filename) return false;
  const normalized = filename.replace(/\\/g, '/');
  if (sourceKind === WEB_SOURCE) {
    return normalized.endsWith('/packages/web/src/components/Icons.tsx');
  }
  if (sourceKind === NATIVE_SOURCE) {
    return normalized.endsWith('/packages/native/src/components/Icons.tsx');
  }
  return false;
}

export default {
  meta: { name: 'icons' },
  rules: {
    'no-direct-icon-import': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        const filename = context.filename ?? context.getFilename?.();

        function checkSource(node, sourceValue) {
          const sourceKind = matchIconSource(sourceValue);
          if (!sourceKind) return;
          if (!isAllowed(filename, sourceKind)) {
            context.report({ node, message: MESSAGES[sourceKind] });
          }
        }

        return {
          ImportDeclaration(node) {
            checkSource(node, node.source?.value);
          },
          ExportNamedDeclaration(node) {
            if (node.source) {
              checkSource(node, node.source.value);
            }
          },
          ExportAllDeclaration(node) {
            checkSource(node, node.source?.value);
          },
          ImportExpression(node) {
            checkSource(node, getStaticString(node.source));
          },
          CallExpression(node) {
            if (
              node.callee?.type === 'Identifier' &&
              node.callee.name === 'require' &&
              node.arguments?.length > 0
            ) {
              checkSource(node, getStaticString(node.arguments[0]));
            }
          },
        };
      },
    },
  },
};
