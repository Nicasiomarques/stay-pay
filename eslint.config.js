// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // React Compiler diagnostics added in eslint-plugin-react-hooks v7 (eslint-config-expo 58).
    // The app does not enable the React Compiler yet, so these flag pre-existing patterns
    // (Animated.Value in useRef, setState in effects, inline skeleton components) as warnings
    // until they are refactored.
    rules: {
      "react-hooks/refs": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/static-components": "warn",
    },
  },
]);
