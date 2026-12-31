import QRCode from "qrcode"
import { useMemo } from "react"
import Svg, { Path, Rect } from "react-native-svg"

export interface QrCodeNativeProps {
	value: string
	size?: number
}

export const QrCodeNative = ({ value, size = 180 }: QrCodeNativeProps) => {
	const matrix = useMemo(() => {
		if (!value) return null
		return QRCode.create(value, { errorCorrectionLevel: "M" }).modules
	}, [value])

	if (!matrix) return null

	const count = matrix.size
	const quietZone = 2
	const viewBoxSize = count + quietZone * 2
	const rects: string[] = []

	for (let row = 0; row < count; row += 1) {
		for (let col = 0; col < count; col += 1) {
			if (matrix.get(row, col)) {
				rects.push(`M${col + quietZone},${row + quietZone}h1v1h-1z`)
			}
		}
	}

	return (
		<Svg width={size} height={size} viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}>
			<Rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
			<Path d={rects.join("")} fill="#0a0a0a" />
		</Svg>
	)
}
