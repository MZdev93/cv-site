import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,

  {
    /* Top-level application scripts run in the browser. This covers the
       homepage and all interactive project demos (quiz, camera, calculator,
       Hangman, etc.) without having to maintain a list of every new demo. */
    files: ["*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: globals.browser,
    },
  },

  {
    /* Node ESM build scripts. Browser globals are also declared because
       page.evaluate() callbacks execute in the browser context. */
    files: ["scripts/**/*.js", "playwright.config.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.node, ...globals.browser },
    },
  },

  {
    /* Playwright test files use Node and browser APIs. */
    files: ["tests/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      "no-empty-pattern": ["error", { allowObjectPatternsAsParameters: true }],
    },
  },

  {
    files: ["*.js", "scripts/**/*.js", "playwright.config.js", "tests/**/*.js"],
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": "off",
      /* Empty catches are intentional for storage access that may throw
         in private browsing or when browser storage is disabled. */
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
];
