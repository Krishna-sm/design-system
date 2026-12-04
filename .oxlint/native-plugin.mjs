const MESSAGE =
  "Do not import `Text` from 'react-native' outside `Text.tsx` — import `Text` from '@base-ds/native/components/Text' instead.";

function isAllowedFile(filename) {
  if (!filename) return false;
  const normalized = filename.replace(/\\/g, '/');
  return normalized.endsWith('/packages/native/src/components/Text.tsx');
}

export default {
  meta: { name: 'native' },
  rules: {
    'no-raw-rn-text': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        const filename = context.filename ?? context.getFilename?.();
        if (isAllowedFile(filename)) return {};

        const rnNamespaces = new Set();

        return {
          ImportDeclaration(node) {
            if (node.source?.value !== 'react-native' || node.importKind === 'type') return;
            for (const spec of node.specifiers ?? []) {
              if (
                spec.type === 'ImportSpecifier' &&
                spec.importKind !== 'type' &&
                spec.imported?.type === 'Identifier' &&
                spec.imported.name === 'Text'
              ) {
                context.report({ node: spec, message: MESSAGE });
              } else if (
                spec.type === 'ImportNamespaceSpecifier' ||
                spec.type === 'ImportDefaultSpecifier'
              ) {
                rnNamespaces.add(spec.local.name);
              }
            }
          },
          MemberExpression(node) {
            if (
              !node.computed &&
              node.object?.type === 'Identifier' &&
              rnNamespaces.has(node.object.name) &&
              node.property?.type === 'Identifier' &&
              node.property.name === 'Text'
            ) {
              context.report({ node, message: MESSAGE });
            }
          },
          JSXOpeningElement(node) {
            const name = node.name;
            if (
              name?.type === 'JSXMemberExpression' &&
              name.object?.type === 'JSXIdentifier' &&
              rnNamespaces.has(name.object.name) &&
              name.property?.name === 'Text'
            ) {
              context.report({ node: name, message: MESSAGE });
            }
          },
        };
      },
    },
  },
};
