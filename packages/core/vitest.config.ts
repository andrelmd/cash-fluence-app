import { defineConfig } from "vitest/config"

export default defineConfig({
	test: {
		projects: [
			{
				test: {
					name: "core",
					environment: "node",
					include: ["src/**/*.spec.ts"],
					exclude: ["src/react/**"],
				},
			},
			{
				test: {
					name: "react",
					environment: "jsdom",
					include: ["src/react/**/*.spec.{ts,tsx}"],
				},
			},
		],
	},
})
