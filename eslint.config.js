import js from "@eslint/js"
import pluginVue from "eslint-plugin-vue"
import eslintConfigPrettier from "eslint-config-prettier"
import globals from "globals"

export default [
  // Remplace l'ancien `--ignore-path .gitignore`
  {
    ignores: ["packages/**", "dist/**", "dev-dist/**", "docker/**", "node_modules/**"],
  },

  js.configs.recommended,
  // `flat/essential` = équivalent de l'ancien `vue3-essential` (prévention de
  // bugs uniquement). Passer à `flat/recommended` pour un style plus strict.
  ...pluginVue.configs["flat/essential"],

  // Réglages communs à tous les .js / .vue (navigateur)
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        // `define` Vite (cf. vite.config.js), utilisé dans src/App.vue, etc.
        APP_VERSION: "readonly",
      },
    },
    rules: {
      "no-console": "off",
      "no-debugger": "warn",
    },
  },

  // Overrides propres aux SFC
  {
    files: ["**/*.vue", "src/main.js"],
    rules: {
      // Le projet (skeleton) utilise des noms de composants d'un seul mot :
      // Btn.vue, Radio.vue, Container.vue, Section.vue, Loader.vue…
      "vue/multi-word-component-names": "off",
      "vue/no-reserved-component-names": "off",
    },
  },

  // Service worker
  {
    files: ["src/sw.js"],
    languageOptions: {
      globals: globals.serviceworker,
    },
  },

  // Fichiers de config exécutés par Node
  {
    files: ["*.config.js", "eslint.config.js"],
    languageOptions: {
      globals: globals.node,
    },
  },

  // Doit rester en dernier : neutralise les règles de style qui entrent en
  // conflit avec l'extension VS Code « Prettier - Code formatter » (.prettierrc)
  eslintConfigPrettier,
]
