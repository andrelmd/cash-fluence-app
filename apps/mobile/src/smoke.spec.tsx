import { formatCurrency } from "@cash-fluence/core"
import { render, screen } from "@testing-library/react-native"
import { Text } from "react-native"
import HomeScreen from "../app/index"

describe("Mobile scaffold smoke test", () => {
	it("renders the home screen and imports @cash-fluence/core helpers", async () => {
		await render(<HomeScreen />)

		expect(screen.getByText("Cash Fluence")).toBeTruthy()
		expect(screen.getByText("Controle financeiro pessoal no Android e Desktop.")).toBeTruthy()

		await render(<Text>{formatCurrency(123.45)}</Text>)
		expect(screen.getByText(/123,45/)).toBeTruthy()
	})
})
