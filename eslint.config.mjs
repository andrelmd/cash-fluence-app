import js from "@eslint/js"
import eslintConfigPrettier from "eslint-config-prettier/flat"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import { defineConfig } from "eslint/config"
import tseslint from "typescript-eslint"

export default defineConfig(
	{
		ignores: [
			".agents/**",
			".opencode/**",
			"**/dist/**",
			"**/node_modules/**",
			"**/target/**",
			"**/.expo/**",
			"**/android/**",
			"**/ios/**",
			"graphify-out/**",
			"packages/core/src/database/migrations/migrations.generated.ts",
		],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ["**/*.{js,mjs}"],
		languageOptions: {
			globals: {
				Buffer: "readonly",
				URL: "readonly",
				console: "readonly",
				process: "readonly",
			},
		},
	},
	{
		files: ["**/*.{ts,tsx}"],
		rules: {
			"@typescript-eslint/no-empty-object-type": [
				"error",
				{
					allowInterfaces: "with-single-extends",
				},
			],
			"@typescript-eslint/no-explicit-any": "warn",
			"@typescript-eslint/no-unused-vars": [
				"error",
				{
					argsIgnorePattern: "^_",
					varsIgnorePattern: "^_",
					caughtErrorsIgnorePattern: "^_",
				},
			],
		},
	},
	{
		files: ["**/*.{tsx,jsx}"],
		...reactHooks.configs.flat.recommended,
		rules: {
			...reactHooks.configs.flat.recommended.rules,
			"react-hooks/purity": "warn",
			"react-hooks/set-state-in-effect": "warn",
		},
	},
	{
		files: ["apps/desktop/src/**/*.{ts,tsx}"],
		...reactRefresh.configs.vite,
	},
	{
		files: ["**/*.context.tsx", "apps/desktop/src/components/ui/**/*.{ts,tsx}"],
		rules: {
			"react-refresh/only-export-components": "off",
		},
	},
	eslintConfigPrettier
)
