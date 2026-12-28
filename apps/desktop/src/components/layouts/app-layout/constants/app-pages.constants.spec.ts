import { describe, expect, it } from "vitest"
import { getAppPageTitle } from "../../../../helpers/get-app-page-title.helper"
import { AppPage, appPages } from "./app-pages.constants"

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
