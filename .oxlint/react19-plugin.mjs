// Local React 19 lint rules that oxlint cannot express natively.
const MESSAGES = {
  forwardRef: 'Do not use forwardRef in React 19 — pass `ref` as a regular prop.',
  MutableRefObject: 'MutableRefObject is deprecated in React 19 — use `RefObject` or `Ref`.',
};

export default {
  meta: { name: 'react19' },
  rules: {
    'no-context-provider': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        return {
          JSXOpeningElement(node) {
            const name = node.name;
            if (
              name?.type === 'JSXMemberExpression' &&
              name.property?.name === 'Provider' &&
              name.object?.type === 'JSXIdentifier' &&
              /Context$/.test(name.object.name)
            ) {
              context.report({
                node,
                message: `Render <${name.object.name}> directly instead of <${name.object.name}.Provider> in React 19.`,
              });
            }
          },
        };
      },
    },
    'no-react-namespace-deprecated': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        // Track local identifiers bound to the `react` module (default or namespace import).
        const reactNamespaces = new Set();

        return {
          ImportDeclaration(node) {
            if (node.source?.value !== 'react') return;
            for (const spec of node.specifiers ?? []) {
              if (
                spec.type === 'ImportNamespaceSpecifier' ||
                spec.type === 'ImportDefaultSpecifier'
              ) {
                reactNamespaces.add(spec.local.name);
              }
            }
          },
          MemberExpression(node) {
            if (
              node.object?.type === 'Identifier' &&
              reactNamespaces.has(node.object.name) &&
              node.object.name !== 'React' &&
              node.property?.type === 'Identifier' &&
              node.property.name === 'forwardRef'
            ) {
              context.report({ node, message: MESSAGES.forwardRef });
            }
          },
          TSQualifiedName(node) {
            if (
              node.left?.type === 'Identifier' &&
              reactNamespaces.has(node.left.name) &&
              node.left.name !== 'React' &&
              node.right?.type === 'Identifier' &&
              node.right.name === 'MutableRefObject'
            ) {
              context.report({ node, message: MESSAGES.MutableRefObject });
            }
          },
          VariableDeclarator(node) {
            if (
              node.init?.type === 'Identifier' &&
              reactNamespaces.has(node.init.name) &&
              node.init.name !== 'React' &&
              node.id?.type === 'ObjectPattern'
            ) {
              for (const prop of node.id.properties ?? []) {
                if (
                  prop.type === 'Property' &&
                  prop.key?.type === 'Identifier' &&
                  prop.key.name in MESSAGES
                ) {
                  context.report({ node: prop, message: MESSAGES[prop.key.name] });
                }
              }
            }
          },
        };
      },
    },
  },
};
