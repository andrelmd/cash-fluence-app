import path from "node:path"
import { createRequire } from "node:module"
import js from "@eslint/js"
import eslintConfigExpo from "eslint-config-expo/flat.js"
import eslintConfigPrettier from "eslint-config-prettier/flat"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import { defineConfig } from "eslint/config"
import tseslint from "typescript-eslint"

const require = createRequire(import.meta.url)
const expoConfigDir = path.dirname(require.resolve("eslint-config-expo/package.json"))
const tsResolverPath = require.resolve("eslint-import-resolver-typescript", { paths: [expoConfigDir] })

const mobileExpoConfigs = eslintConfigExpo
	.filter((config) => !("ignores" in config && Object.keys(config).length === 1))
	.map((config) => {
		const nextConfig = {
			...config,
			files: (config.files ?? ["**/*.{js,jsx,ts,tsx}"]).map((pattern) => `apps/mobile/${pattern}`),
		}

		if (nextConfig.plugins) {
			const restPlugins = { ...nextConfig.plugins }
			delete restPlugins["@typescript-eslint"]
			delete restPlugins["react-hooks"]
			if (Object.keys(restPlugins).length > 0) {
				nextConfig.plugins = restPlugins
			} else {
				delete nextConfig.plugins
			}
		}

		if (nextConfig.rules) {
			nextConfig.rules = Object.fromEntries(
				Object.entries(nextConfig.rules).filter(([ruleName]) => !ruleName.startsWith("react-hooks/"))
			)
		}

		if (nextConfig.settings?.react) {
			nextConfig.settings = {
				...nextConfig.settings,
				react: { version: "19.3.0" },
			}
		}

		if (nextConfig.settings?.["import/resolver"]?.typescript) {
			nextConfig.settings = {
				...nextConfig.settings,
				"import/resolver": {
					...nextConfig.settings["import/resolver"],
					[tsResolverPath]: {
						project: "./apps/mobile/tsconfig.json",
					},
				},
			}
			delete nextConfig.settings["import/resolver"].typescript
		}

		return nextConfig
	})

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
	...mobileExpoConfigs,
	{
		files: ["apps/mobile/*.config.js", "apps/mobile/plugins/*.js", "apps/mobile/src/test/*.js"],
		languageOptions: {
			globals: {
				__dirname: "readonly",
				exports: "writable",
				module: "writable",
				require: "readonly",
			},
		},
		rules: {
			"@typescript-eslint/no-require-imports": "off",
		},
	},
	{
		files: ["apps/mobile/**/*.spec.{ts,tsx}"],
		languageOptions: {
			globals: {
				afterAll: "readonly",
				afterEach: "readonly",
				beforeAll: "readonly",
				beforeEach: "readonly",
				describe: "readonly",
				expect: "readonly",
				it: "readonly",
				jest: "readonly",
				test: "readonly",
			},
		},
	},
	eslintConfigPrettier
)
