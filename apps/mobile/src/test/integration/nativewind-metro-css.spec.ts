import { execFileSync } from "node:child_process"
import path from "node:path"

describe("NativeWind v5 global.css compilation", () => {
	const mobileRoot = path.resolve(__dirname, "../../..")

	it("compiles light and dark tokens and utility classes via @tailwindcss/node + react-native-css/compiler", () => {
		const script = `
			const fs = require("node:fs");
			const path = require("node:path");
			const tw = require("@tailwindcss/node");
			const { Scanner } = require("@tailwindcss/oxide");
			const { compile } = require("react-native-css/compiler");

			(async () => {
				const projectRoot = ${JSON.stringify(mobileRoot)};
				const cssPath = path.join(projectRoot, "global.css");
				const compiler = await tw.compile(fs.readFileSync(cssPath, "utf8"), {
					base: projectRoot,
					onDependency: () => {},
				});
				const scanner = new Scanner({
					sources: [
						{ base: path.join(projectRoot, "src"), pattern: "**/*", negated: false },
						{ base: path.join(projectRoot, "app"), pattern: "**/*", negated: false },
					],
				});
				const builtCss = compiler.build(scanner.scan());
				const compiled = compile(builtCss, { filename: cssPath, projectRoot });
				const sheet = compiled.stylesheet();
				process.stdout.write(JSON.stringify({
					warnings: compiled.warnings(),
					vr: sheet.vr,
					classes: sheet.s.map(([name]) => name),
				}));
			})();
		`

		const stdout = execFileSync(process.execPath, ["-e", script], {
			cwd: path.resolve(mobileRoot, "../.."),
			encoding: "utf8",
		})
		const parsed = JSON.parse(stdout) as {
			warnings: { syntax?: unknown[]; selectors?: unknown[] }
			vr: [string, unknown[]][]
			classes: string[]
		}

		expect(parsed.warnings.syntax ?? []).toEqual([])
		expect(parsed.warnings.selectors ?? []).toEqual([])

		const tokenNames = parsed.vr.map(([name]) => name)
		for (const token of [
			"background",
			"foreground",
			"card",
			"card-foreground",
			"primary",
			"secondary",
			"muted",
			"destructive",
			"border",
			"input",
			"chart-1",
			"chart-2",
		]) {
			expect(tokenNames).toContain(token)
		}

		expect(parsed.classes).toContain("bg-card")
		expect(parsed.classes).toContain("text-foreground")
		expect(parsed.classes).toContain("bg-background")
	})

	it("expands Tailwind v4 @theme tokens and utility classes through Metro transformer", () => {
		const script = `
			const fs = require("node:fs");
			const path = require("node:path");
			const projectRoot = ${JSON.stringify(mobileRoot)};
			const metroConfig = require(path.join(projectRoot, "metro.config.js"));
			const transformer = require(metroConfig.transformerPath);

			(async () => {
				const warnings = [];
				const origWarn = console.warn;
				console.warn = (...args) => warnings.push(args.map(String).join(" "));
				try {
					const res = await transformer.transform(
						metroConfig.transformer,
						projectRoot,
						"global.css",
						fs.readFileSync(path.join(projectRoot, "global.css")),
						{
							dev: false,
							hot: false,
							minify: false,
							platform: "android",
							type: "module",
							customTransformOptions: {},
						}
					);
					process.stdout.write(JSON.stringify({
						warnings,
						code: res.output[0].data.code,
					}));
				} finally {
					console.warn = origWarn;
				}
			})();
		`

		const stdout = execFileSync(process.execPath, ["-e", script], {
			cwd: path.resolve(mobileRoot, "../.."),
			encoding: "utf8",
		})
		const parsed = JSON.parse(stdout) as { warnings: string[]; code: string }

		expect(parsed.warnings.join("\n")).not.toContain("Unknown at rule: @theme")
		expect(parsed.code).toContain('"vr"')
		expect(parsed.code).toContain("bg-card")
		expect(parsed.code).toContain("text-foreground")
	})
})
