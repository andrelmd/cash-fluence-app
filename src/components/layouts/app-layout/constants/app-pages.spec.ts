import { describe, expect, it } from "vitest"
import { getAppPageTitle } from "../../../../helpers/get-app-page-title"
import { AppPage, appPages } from "./app-pages"

describe("appPages", () => {
	it("includes the settings page in the navigation", () => {
		expect(appPages).toContainEqual(
			expect.objectContaining({
				label: "Configurações",
				value: AppPage.SETTINGS,
			})
		)
		expect(getAppPageTitle(AppPage.SETTINGS)).toBe("Configurações")
	})
})
