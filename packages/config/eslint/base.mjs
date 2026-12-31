import tseslint from "typescript-eslint";

export function createBaseConfig() {
  return tseslint.config(
    {
      ignores: ["**/dist/**", "**/.next/**", "**/.turbo/**", "**/node_modules/**"],
    },
    ...tseslint.configs.recommended,
    {
      rules: {
        "@typescript-eslint/no-unused-vars": [
          "error",
          { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
        ],
        "@typescript-eslint/consistent-type-imports": [
          "warn",
          { prefer: "type-imports" },
        ],
      },
    }
  );
}

export default createBaseConfig;

