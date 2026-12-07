import js from '@eslint/js'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import prettierConfig from 'eslint-config-prettier'
import { existsSync } from 'fs'

export default [
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      // Worktrees live at .claude/worktrees/<task> (see the working agreement),
      // which is INSIDE the repo — so `eslint .` walks into them and lints
      // another branch's files against THIS checkout's tsconfig. Every one of
      // them then fails with "file was not found in any of the provided
      // project(s)", which reads as a broken config rather than as a stray
      // directory.
      '.claude/worktrees/**',
      '**/coverage/**',
      '**/*.test.ts',
      '**/*.test.tsx',
      // Build/test config files sit outside every tsconfig `include`, so the
      // type-checked rules cannot resolve them and report the config itself as
      // broken.
      '**/vite.config.ts',
      // Config-time module: it resolves the app's display name from
      // @wolffm/catalogue for both vite.config.ts and vitest.config.ts. Ignored
      // alongside them because tsconfig's `include` is src-only, so typed
      // linting cannot resolve a file at the repo root.
      '**/app-name.ts',
      '**/vitest.config.ts'
    ]
  },

  // -------------------------------------------------------------
  // Base TypeScript + React config
  // -------------------------------------------------------------
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: [
          './tsconfig.json',
          ...(existsSync('./worker/tsconfig.json') ? ['./worker/tsconfig.json'] : [])
        ]
      },
      globals: {
        // Injected by vite's `define` from @wolffm/catalogue at config time — see
        // vite.config.ts. It is a build-time literal, so no-undef cannot see the
        // ambient declaration in src/globals.d.ts.
        __HADOKU_APP_NAME__: 'readonly',
        // Sanitize keys to fix globals.browser bug (trailing whitespace in "AudioWorkletGlobalScope ")
        ...Object.fromEntries(
          Object.entries(globals.browser).map(([key, value]) => [key.trim(), value])
        )
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'react-hooks': reactHooks
    },
    rules: {
      // Pull in all recommended + strict TS rules
      ...js.configs.recommended.rules,
      ...tsPlugin.configs['recommended'].rules,
      ...tsPlugin.configs['recommended-type-checked'].rules,
      ...tsPlugin.configs['stylistic-type-checked'].rules,
      // TS resolves identifiers itself (incl. type-only names like React in
      // React.PointerEvent); no-undef on TS files only false-positives.
      'no-undef': 'off',

      // -----------------------------
      //     SENSIBLE STRICT RULES
      // -----------------------------

      // A hook called conditionally or after an early return breaks React's call-order
      // bookkeeping silently; exhaustive-deps stays off (hadoku_site#741).
      'react-hooks/rules-of-hooks': 'error',

      // Prevent sloppy code paths
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',

      // Avoid silent bugs
      '@typescript-eslint/no-unnecessary-condition': 'off', // Allow defensive null checks
      '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],

      // Real-world strictness
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
      ],
      '@typescript-eslint/no-explicit-any': ['warn', { fixToUnknown: false }],
      '@typescript-eslint/no-non-null-assertion': 'off', // Allow ! after validation checks

      // Browser correctness
      'no-restricted-globals': ['error', 'event', 'fdescribe'],

      // Safer equality
      eqeqeq: ['error', 'always'],

      // Clean imports
      'no-unused-vars': 'off',
      'no-duplicate-imports': 'error',
      'no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],

      // Allow void for fire-and-forget async (cleaner than .catch(() => {}))
      'no-void': 'off',

      // Allow console logs when intentional
      'no-console': 'off',

      // Allow intentional || for empty strings and falsy values
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/prefer-optional-chain': 'off'
    }
  },

  // -------------------------------------------------------------
  // PRETTIER OVERRIDES (must be last)
  // -------------------------------------------------------------
  prettierConfig
]
