import { Text, View } from "react-native"

export default function HomeScreen() {
	return (
		<View className="flex-1 items-center justify-center bg-white px-6">
			<Text className="text-2xl font-bold text-slate-900">Cash Fluence</Text>
			<Text className="mt-2 text-center text-sm text-slate-600">
				Controle financeiro pessoal no Android e Desktop.
			</Text>
		</View>
	)
}
