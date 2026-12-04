// Local React 19 lint rules that oxlint cannot express natively.
const MESSAGES = {
  forwardRef: 'Do not use forwardRef in React 19 — pass `ref` as a regular prop.',
  MutableRefObject: 'MutableRefObject is deprecated in React 19 — use `RefObject` or `Ref`.',
  elementRef:
    'Accessing `element.ref` is deprecated in React 19 — read `element.props.ref` instead.',
};

const REACT_ELEMENT_TYPES = new Set([
  'ReactElement',
  'FunctionComponentElement',
  'ComponentElement',
]);

const REACT_ELEMENT_FACTORIES = new Set(['createElement', 'cloneElement', 'jsx', 'jsxs']);

function unwrapExpr(node) {
  let current = node;
  while (
    current &&
    (current.type === 'TSAsExpression' ||
      current.type === 'TSTypeAssertion' ||
      current.type === 'TSSatisfiesExpression' ||
      current.type === 'TSNonNullExpression' ||
      current.type === 'ParenthesizedExpression' ||
      current.type === 'ChainExpression')
  ) {
    current = current.expression;
  }
  return current;
}

function recordReactImports(node, reactNamespaces, namedImports) {
  if (node.source?.value !== 'react' && node.source?.value !== 'react/jsx-runtime') return;
  for (const spec of node.specifiers ?? []) {
    if (
      node.source.value === 'react' &&
      (spec.type === 'ImportNamespaceSpecifier' || spec.type === 'ImportDefaultSpecifier')
    ) {
      reactNamespaces.add(spec.local.name);
    } else if (spec.type === 'ImportSpecifier' && spec.imported?.type === 'Identifier') {
      const target = namedImports[spec.imported.name];
      if (target) target.add(spec.local.name);
    }
  }
}

function isCallTo(node, localNames, reactNamespaces, memberName) {
  const expr = unwrapExpr(node);
  if (expr?.type !== 'CallExpression') return false;
  const callee = expr.callee;
  if (callee?.type === 'Identifier') return localNames.has(callee.name);
  if (
    callee?.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object?.type === 'Identifier' &&
    reactNamespaces.has(callee.object.name) &&
    callee.property?.type === 'Identifier'
  ) {
    return callee.property.name === memberName;
  }
  return false;
}

function getQualifiedRightName(node) {
  let current = node;
  while (current?.type === 'TSQualifiedName') current = current.right;
  return current?.type === 'Identifier' ? current.name : null;
}

function hasReactElementType(typeNode) {
  if (!typeNode) return false;
  if (typeNode.type === 'TSParenthesizedType') return hasReactElementType(typeNode.typeAnnotation);
  if (typeNode.type === 'TSUnionType' || typeNode.type === 'TSIntersectionType') {
    return typeNode.types.some(hasReactElementType);
  }
  if (typeNode.type !== 'TSTypeReference') return false;
  const name = typeNode.typeName;
  if (name?.type === 'Identifier') return REACT_ELEMENT_TYPES.has(name.name);
  if (name?.type === 'TSQualifiedName') {
    const right = getQualifiedRightName(name);
    if (right && REACT_ELEMENT_TYPES.has(right)) return true;
    // Match JSX.Element or React.JSX.Element
    if (
      right === 'Element' &&
      ((name.left?.type === 'Identifier' && name.left.name === 'JSX') ||
        (name.left?.type === 'TSQualifiedName' && name.left.right?.name === 'JSX'))
    ) {
      return true;
    }
  }
  return false;
}

function hasElementCast(node) {
  let current = node;
  while (
    current &&
    (current.type === 'TSAsExpression' ||
      current.type === 'TSTypeAssertion' ||
      current.type === 'TSSatisfiesExpression' ||
      current.type === 'ParenthesizedExpression')
  ) {
    if (hasReactElementType(current.typeAnnotation)) return true;
    current = current.expression;
  }
  return false;
}

export default {
  meta: { name: 'react19' },
  rules: {
    'no-context-provider': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        const reactNamespaces = new Set();
        const createContextNames = new Set();
        const contextIdentifiers = new Set();

        const isCreateContextCall = (expr) =>
          isCallTo(expr, createContextNames, reactNamespaces, 'createContext');

        return {
          ImportDeclaration(node) {
            recordReactImports(node, reactNamespaces, { createContext: createContextNames });
          },
          VariableDeclarator(node) {
            if (node.id?.type === 'Identifier' && isCreateContextCall(node.init)) {
              contextIdentifiers.add(node.id.name);
            }
          },
          AssignmentExpression(node) {
            if (node.left?.type === 'Identifier' && isCreateContextCall(node.right)) {
              contextIdentifiers.add(node.left.name);
            }
          },
          JSXOpeningElement(node) {
            const name = node.name;
            if (
              name?.type === 'JSXMemberExpression' &&
              name.property?.name === 'Provider' &&
              name.object?.type === 'JSXIdentifier' &&
              (contextIdentifiers.has(name.object.name) || /Context$/.test(name.object.name))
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
            recordReactImports(node, reactNamespaces, {});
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
    'no-element-ref': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        const reactNamespaces = new Set();
        const factoryLocals = {
          createElement: new Set(),
          cloneElement: new Set(),
          jsx: new Set(),
          jsxs: new Set(),
        };
        const elementIdentifiers = new Set();

        const isElementExpr = (expr) => {
          const inner = unwrapExpr(expr);
          if (!inner) return false;
          if (inner.type === 'JSXElement' || inner.type === 'JSXFragment') return true;
          for (const factory of REACT_ELEMENT_FACTORIES) {
            if (isCallTo(inner, factoryLocals[factory], reactNamespaces, factory)) return true;
          }
          // React.Children.only(...)
          if (
            inner.type === 'CallExpression' &&
            inner.callee?.type === 'MemberExpression' &&
            !inner.callee.computed &&
            inner.callee.property?.type === 'Identifier' &&
            inner.callee.property.name === 'only' &&
            inner.callee.object?.type === 'MemberExpression' &&
            inner.callee.object.property?.type === 'Identifier' &&
            inner.callee.object.property.name === 'Children'
          ) {
            return true;
          }
          return false;
        };

        const isChildrenExpr = (expr) =>
          (expr?.type === 'Identifier' && expr.name === 'children') ||
          (expr?.type === 'MemberExpression' &&
            !expr.computed &&
            expr.property?.type === 'Identifier' &&
            expr.property.name === 'children');

        return {
          ImportDeclaration(node) {
            recordReactImports(node, reactNamespaces, factoryLocals);
          },
          Identifier(node) {
            if (hasReactElementType(node.typeAnnotation?.typeAnnotation)) {
              elementIdentifiers.add(node.name);
            }
          },
          VariableDeclarator(node) {
            if (
              node.id?.type === 'Identifier' &&
              (isElementExpr(node.init) ||
                hasElementCast(node.init) ||
                isChildrenExpr(unwrapExpr(node.init)))
            ) {
              elementIdentifiers.add(node.id.name);
            }
          },
          MemberExpression(node) {
            if (
              node.computed ||
              node.property?.type !== 'Identifier' ||
              node.property.name !== 'ref'
            ) {
              return;
            }
            // Allow valid React 19 `element.props.ref` or `props.ref`.
            const target = unwrapExpr(node.object);
            if (!target) return;
            if (
              (target.type === 'Identifier' && target.name === 'props') ||
              (target.type === 'MemberExpression' &&
                !target.computed &&
                target.property?.type === 'Identifier' &&
                target.property.name === 'props')
            ) {
              return;
            }

            if (
              hasElementCast(node.object) ||
              isElementExpr(target) ||
              isChildrenExpr(target) ||
              (target.type === 'Identifier' &&
                (elementIdentifiers.has(target.name) || /^element$/i.test(target.name)))
            ) {
              context.report({ node: node.property, message: MESSAGES.elementRef });
            }
          },
        };
      },
    },
  },
};
