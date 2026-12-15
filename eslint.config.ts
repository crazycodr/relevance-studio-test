// Mechanical rules of the code-style standard (docs/standards/code-style/linting/typescript.md).
import eslint from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      'reports/**',
      'test-results/**',
      'docs/**',
      '**/contract/openapi.generated.ts',
    ],
  },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { jsdoc },
    rules: {
      'id-length': ['error', { min: 2, exceptions: ['i', 'j'], properties: 'never' }],
      'no-restricted-syntax': [
        'error',
        { selector: 'ImportNamespaceSpecifier', message: 'Import each name explicitly (CQ-3).' },
        { selector: 'TSEnumDeclaration', message: 'Use a frozen `as const` object in enums/ (CQ-29).' },
      ],
      'max-params': ['error', 3],
      curly: ['error', 'all'],
      'max-statements-per-line': ['error', { max: 1 }],
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'no-empty': ['error', { allowEmptyCatch: false }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'jsdoc/require-throws': 'error',
    },
  },
  {
    files: ['web/src/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  prettierConfig,
);
