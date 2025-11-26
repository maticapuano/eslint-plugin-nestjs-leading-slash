/**
 * List of NestJS HTTP decorators that should be validated
 */
const HTTP_DECORATORS = [
  "Get",
  "Post",
  "Put",
  "Patch",
  "Delete",
  "Options",
  "Head",
  "All",
];

/**
 * Checks if a node is a NestJS HTTP decorator
 * @param {Object} expression - The decorator expression
 * @returns {boolean} - True if it's a valid HTTP decorator
 */
function isHttpDecorator(expression) {
  if (!expression || !expression.callee) {
    return false;
  }

  const decoratorName = expression.callee.name;
  return HTTP_DECORATORS.includes(decoratorName);
}

/**
 * Extracts the route value from the decorator argument
 * @param {Object} arg - The decorator argument
 * @returns {string|null} - The route value or null if not valid
 */
function extractRoutePath(arg) {
  if (!arg) {
    return null;
  }

  // Supports Literal (direct string) and TemplateLiteral
  if (arg.type === "Literal" && typeof arg.value === "string") {
    return arg.value;
  }

  if (arg.type === "TemplateLiteral") {
    // For TemplateLiteral, we only validate if it has a single expression without variables
    if (arg.expressions.length === 0 && arg.quasis.length === 1) {
      return arg.quasis[0].value.cooked;
    }
  }

  return null;
}

/**
 * Creates an automatic fix to add the leading slash
 * @param {Object} fixer - The ESLint fixer object
 * @param {Object} argNode - The argument node to fix
 * @param {string} routePath - The current route without slash
 * @returns {Object|null} - The fix to apply or null if it cannot be applied
 */
function createFix(fixer, argNode, routePath) {
  if (argNode.type === "Literal") {
    // For literals, we add the '/' right after the opening quote
    // range[0] is the position of the opening quote
    const quotePosition = argNode.range[0] + 1;
    return fixer.insertTextAfterRange([argNode.range[0], quotePosition], "/");
  }

  if (argNode.type === "TemplateLiteral") {
    // For template literals, we add the '/' at the beginning of the first quasi
    const firstQuasi = argNode.quasis[0];

    if (firstQuasi && firstQuasi.range) {
      // range[0] is the position of the backtick

      const backtickPosition = firstQuasi.range[0] + 1;
      return fixer.insertTextAfterRange(
        [firstQuasi.range[0], backtickPosition],
        "/"
      );
    }
  }

  return null;
}

const enforce = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce leading slash in NestJS route decorators (Get, Post, Put, etc.)",
      category: "Best Practices",
      recommended: true,
    },
    fixable: "code",
    schema: [],
    messages: {
      missingLeadingSlash:
        'Route "{{routePath}}" in @{{decoratorName}}() should start with a leading slash. Use "{{examplePath}}" instead.',
    },
  },

  create(context) {
    return {
      MethodDefinition(node) {
        const decorators = node.decorators || [];

        for (const decorator of decorators) {
          const expression = decorator.expression;

          if (!isHttpDecorator(expression)) {
            continue;
          }

          const decoratorName = expression.callee.name;
          const args = expression.arguments;

          // If there are no arguments, the route is '/' by default (valid)
          if (args.length === 0) {
            continue;
          }

          const firstArg = args[0];
          const routePath = extractRoutePath(firstArg);

          // If we can't extract the route (it's a complex expression), skip
          if (routePath === null) {
            continue;
          }

          // Empty route or just '/' is valid
          if (routePath === "" || routePath === "/") {
            continue;
          }

          // Check if the leading slash is missing
          if (!routePath.startsWith("/")) {
            const examplePath = `/${routePath}`;

            context.report({
              node: firstArg,
              messageId: "missingLeadingSlash",
              data: {
                routePath,
                decoratorName,
                examplePath,
              },
              fix(fixer) {
                return createFix(fixer, firstArg, routePath);
              },
            });
          }
        }
      },
    };
  },
};

const plugin = {
  rules: {
    "enforce-leading-slash": enforce,
  },
  meta: {
    name: "eslint-plugin-nestjs-leading-slash",
    version: "1.0.0",
  },
};

export default plugin;
