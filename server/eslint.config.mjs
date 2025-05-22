import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig({
  // --------------------------------------------------------------------------
  // Language Options: replace `env` with globals in flat config
  // --------------------------------------------------------------------------
  languageOptions: {
    parserOptions: {
      ecmaVersion: "latest",
      sourceType: "script", // commonjs
    },
    globals: {
      ...globals.node,
      ...globals.commonjs,
      // Uncomment if you need browser globals:
      // ...globals.browser,
    },
  },

  // --------------------------------------------------------------------------
  // Plugins & Extends
  // --------------------------------------------------------------------------
  plugins: { js },
  extends: ["js/recommended"],

  // --------------------------------------------------------------------------
  // Custom Rules
  // --------------------------------------------------------------------------
  rules: {
    // allow unused function args if they start with an underscore
    "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    // warn instead of error on unnecessary regex escapes
    "no-useless-escape": "warn",
  },

  // --------------------------------------------------------------------------
  // File Matching (apply to all JS variations)
  // --------------------------------------------------------------------------
  files: ["**/*.{js,mjs,cjs}"],
});
