import js from "@eslint/js";
import globals from "globals";

export default [
  {
    // web/ tiene su propio linter (oxlint)
    ignores: ["node_modules/**", "web/**", ".github/**"],
  },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-console": "off",
      // Obliga a usar import/export en lugar de require/module.exports
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.name='require']",
          message: "Usa 'import' en lugar de 'require'.",
        },
        {
          selector:
            "AssignmentExpression[left.object.name='module'][left.property.name='exports']",
          message: "Usa 'export' en lugar de 'module.exports'.",
        },
      ],
    },
  },
];
