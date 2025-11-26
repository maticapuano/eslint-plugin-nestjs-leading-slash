module.exports = {
  env: {
    es2022: true,
    node: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
    ecmaFeatures: {
      decorators: true,
    },
  },
  rules: {
    "no-unused-vars": "warn",
    "no-console": "off",
  },
};
