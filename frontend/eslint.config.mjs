// @ts-check
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';
import queryPlugin from '@tanstack/eslint-plugin-query';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import unusedImportsPlugin from 'eslint-plugin-unused-imports';

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const config = [
  { ignores: ['.next', 'node_modules', 'react_app_to_migrate', 'next-env.d.ts'] },

  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  ...queryPlugin.configs['flat/recommended'],
  eslintPluginPrettierRecommended,

  {
    plugins: { 'unused-imports': unusedImportsPlugin },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': 'off',

      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        { args: 'all', argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],

      'no-console': 'warn',
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "BinaryExpression[operator=/^[!=]=/]:not([left.operator='typeof']) > Literal[value=/./]",
          message: 'Compare with a named value (an enumeration or a constant), never a raw string.',
        },
        {
          selector: 'SwitchCase > Literal[value=/./]',
          message: 'Switch on an enumeration or a constant, never a raw string.',
        },
      ],

      'prettier/prettier': [
        'error',
        {
          semi: true,
          singleQuote: true,
          tabWidth: 2,
          useTabs: false,
          trailingComma: 'all',
          bracketSpacing: true,
          printWidth: 100,
          endOfLine: 'auto',
        },
      ],
    },
  },
  // Copied third-party UI (shadcn): kept as published, so it can be regenerated.
  { files: ['components/ui/**'], rules: { 'no-restricted-syntax': 'off' } },
];

export default config;
