module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true, // Add Jest environment
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  plugins: [
    'react',
  ],
  settings: {
    react: {
      version: 'detect', // Automatically detect React version
    },
  },
  rules: {
    // Disable prop-types validation for now
    'react/prop-types': 'off',
    // Allow unused variables that start with underscore
    'no-unused-vars': ['error', { 'argsIgnorePattern': '^_' }],
    // Allow console.log in development
    'no-console': 'off',
  },
};
