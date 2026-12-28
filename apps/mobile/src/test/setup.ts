import { Appearance } from "react-native"
import "react-native-gesture-handler/jestSetup"

const mockKvStoreMap = new Map<string, string>()
const mockFileContents = new Map<string, string>()

export const resetKvStoreMock = (): void => {
	mockKvStoreMap.clear()
}

export const resetMockFileSystem = (): void => {
	mockFileContents.clear()
}

const createMockKvStorage = () => {
	const getItemSync = jest.fn((key: string): string | null => mockKvStoreMap.get(key) ?? null)
	const setItemSync = jest.fn((key: string, value: string | ((prev: string | null) => string)): void => {
		const prev = mockKvStoreMap.get(key) ?? null
		const next = typeof value === "function" ? value(prev) : value
		mockKvStoreMap.set(key, next)
	})
	const removeItemSync = jest.fn((key: string): boolean => mockKvStoreMap.delete(key))
	const getAllKeysSync = jest.fn((): string[] => Array.from(mockKvStoreMap.keys()))
	const clearSync = jest.fn((): boolean => {
		mockKvStoreMap.clear()
		return true
	})

	const getItemAsync = jest.fn(async (key: string): Promise<string | null> => getItemSync(key))
	const setItemAsync = jest.fn(
		async (key: string, value: string | ((prev: string | null) => string)): Promise<void> => {
			setItemSync(key, value)
		}
	)
	const removeItemAsync = jest.fn(async (key: string): Promise<boolean> => removeItemSync(key))
	const getAllKeysAsync = jest.fn(async (): Promise<string[]> => getAllKeysSync())
	const clearAsync = jest.fn(async (): Promise<boolean> => clearSync())

	return {
		getItemAsync,
		setItemAsync,
		removeItemAsync,
		getAllKeysAsync,
		clearAsync,
		getItemSync,
		setItemSync,
		removeItemSync,
		getAllKeysSync,
		clearSync,
		getItem: getItemAsync,
		setItem: setItemAsync,
		removeItem: async (key: string): Promise<void> => {
			removeItemSync(key)
		},
		getAllKeys: getAllKeysAsync,
		clear: async (): Promise<void> => {
			clearSync()
		},
	}
}

const mockKvStorage = createMockKvStorage()

jest.mock("expo-sqlite/kv-store", () => ({
	__esModule: true,
	default: mockKvStorage,
	AsyncStorage: mockKvStorage,
	Storage: mockKvStorage,
}))

jest.mock("react-native-reanimated", () => jest.requireActual("react-native-reanimated/mock"))

jest.mock(
	"react-native-safe-area-context",
	() => jest.requireActual("react-native-safe-area-context/jest/mock").default
)

jest.mock("react-native-gifted-charts", () => {
	const mockReact = jest.requireActual("react") as typeof import("react")
	const { View: mockView } = jest.requireActual("react-native") as typeof import("react-native")

	return {
		LineChart: (props: {
			data?: unknown[]
			data2?: unknown[]
			pointerConfig?: { pointerLabelComponent?: (items: unknown[]) => import("react").ReactNode }
		}) => {
			const data = props.data ?? []
			const data2 = props.data2 ?? []
			const sampleItems = [data[0], data2[0]].filter(Boolean)
			return mockReact.createElement(
				mockView,
				{
					testID: "gifted-line-chart",
					accessibilityLabel: `line-chart-${data.length}-${data2.length}`,
				},
				props.pointerConfig?.pointerLabelComponent && sampleItems.length > 0
					? props.pointerConfig.pointerLabelComponent(sampleItems)
					: null
			)
		},
	}
})

jest.mock("@react-native-community/datetimepicker", () => {
	const mockReact = jest.requireActual("react") as typeof import("react")
	const { Pressable: mockPressable } = jest.requireActual("react-native") as typeof import("react-native")

	const MockDateTimePicker = (props: {
		value: Date
		testID?: string
		onChange?: (event: { type: string; nativeEvent: { timestamp: number; utcOffset: number } }, date?: Date) => void
	}) =>
		mockReact.createElement(mockPressable, {
			testID: props.testID ?? "mock-date-time-picker",
			accessibilityLabel: "Seletor de data nativo",
			onPress: () => {
				props.onChange?.(
					{
						type: "set",
						nativeEvent: {
							timestamp: props.value.getTime(),
							utcOffset: 0,
						},
					},
					props.value
				)
			},
		})

	return {
		__esModule: true,
		default: MockDateTimePicker,
		DateTimePickerAndroid: {
			open: jest.fn(),
			dismiss: jest.fn(async () => true),
		},
	}
})

jest.mock("sonner-native", () => ({
	Toaster: () => null,
	toast: {
		success: jest.fn(),
		error: jest.fn(),
		info: jest.fn(),
		loading: jest.fn(),
		dismiss: jest.fn(),
		warning: jest.fn(),
		message: jest.fn(),
		promise: jest.fn(),
	},
}))

jest.mock("expo-sharing", () => ({
	isAvailableAsync: jest.fn(async () => true),
	shareAsync: jest.fn(async () => undefined),
}))

jest.mock("expo-document-picker", () => ({
	getDocumentAsync: jest.fn(async () => ({ canceled: true, assets: null })),
}))

class MockFile {
	readonly uri: string

	constructor(baseOrUri: string | { uri: string }, name?: string) {
		const baseUri = typeof baseOrUri === "string" ? baseOrUri : baseOrUri.uri
		this.uri = name ? `${baseUri.replace(/\/$/, "")}/${name}` : baseUri
	}

	async write(content: string): Promise<void> {
		mockFileContents.set(this.uri, content)
	}

	async text(): Promise<string> {
		return mockFileContents.get(this.uri) ?? ""
	}
}

jest.mock("expo-file-system", () => ({
	Paths: {
		cache: { uri: "file:///cache" },
		document: { uri: "file:///document" },
	},
	File: MockFile,
}))

jest.mock("expo-application", () => ({
	nativeApplicationVersion: "0.7.1",
	nativeBuildVersion: "7001",
}))

jest.mock("expo-linking", () => ({
	openURL: jest.fn(async () => true),
}))

jest.mock("lucide-react-native", () => {
	const mockReact = jest.requireActual("react")
	const { View: mockView } = jest.requireActual("react-native")
	const iconCache = new Map()

	return new Proxy(
		{},
		{
			get: (_target, prop: string | symbol) => {
				if (prop === "__esModule") return true
				if (typeof prop === "symbol") return undefined
				if (!iconCache.has(prop)) {
					const IconMock = (props: Record<string, unknown>) =>
						mockReact.createElement(mockView, {
							testID: (props.testID as string | undefined) ?? `lucide-${prop}`,
							accessibilityLabel: props.accessibilityLabel as string | undefined,
						})
					IconMock.displayName = prop
					iconCache.set(prop, IconMock)
				}
				return iconCache.get(prop)
			},
		}
	)
})

if (typeof Appearance.setColorScheme !== "function") {
	Appearance.setColorScheme = jest.fn()
} else {
	jest.spyOn(Appearance, "setColorScheme").mockImplementation(jest.fn())
}

beforeEach(() => {
	resetKvStoreMock()
	resetMockFileSystem()
})
