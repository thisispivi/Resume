import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import stylistic from "@stylistic/eslint-plugin";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import perfectionist from "eslint-plugin-perfectionist";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";

export default defineConfig([
  { ignores: ["dist", "node_modules", "playwright-report", "test-results"] },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      typescriptEslint.configs["flat/recommended-type-checked"],
      reactHooks.configs.flat.recommended,
      eslintReact.configs["recommended-type-checked"],
      jsxA11y.configs.recommended,
    ],
    plugins: {
      "@stylistic": stylistic,
      perfectionist,
      "react-refresh": reactRefresh,
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        __APP_VERSION__: "readonly",
      },
      parser: tsParser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      // Exported functions are declarations, like the components; local helpers may be arrows.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression.init",
          message: "Export a function declaration instead of an arrow function.",
        },
        {
          // Components destructure their props in the signature.
          selector: "MemberExpression[object.name='props']",
          message: "Destructure props in the function signature.",
        },
      ],
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      // react-hooks already runs these checks; @eslint-react ships its own copies.
      "@eslint-react/error-boundaries": "off",
      "@eslint-react/exhaustive-deps": "off",
      "@eslint-react/purity": "off",
      "@eslint-react/rules-of-hooks": "off",
      "@eslint-react/set-state-in-effect": "off",
      "@eslint-react/set-state-in-render": "off",
      "@eslint-react/static-components": "off",
      "@eslint-react/unsupported-syntax": "off",
      "@eslint-react/use-memo": "off",

      "@eslint-react/dom-no-missing-button-type": "error",
      "@eslint-react/dom-no-script-url": "error",
      "@eslint-react/dom-no-dangerously-set-innerhtml": "error",
      "@eslint-react/jsx-no-children-prop": "error",
      "@eslint-react/no-duplicate-key": "error",
      "@eslint-react/jsx-no-useless-fragment": "warn",
      "@eslint-react/no-missing-component-display-name": "warn",
      "@stylistic/jsx-pascal-case": "error",
      "@stylistic/jsx-shorthand-fragment": "error",
      "@stylistic/jsx-curly-brace-presence": "warn",
      "@stylistic/jsx-self-closing-comp": "warn",
      "perfectionist/sort-jsx-props": ["warn", { type: "alphabetical", ignoreCase: true }],

      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
  {
    // The preview only renders entries, which have no ids and hold no state, so index keys are safe.
    files: ["src/components/resume/**/*.tsx"],
    rules: { "@eslint-react/no-array-index-key": "off" },
  },
  eslintConfigPrettier,
]);
