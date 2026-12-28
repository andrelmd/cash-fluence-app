import QRCode from "qrcode"
import { useMemo } from "react"

export interface QrCodeSvgProps {
	value: string
	size?: number
}

export const QrCodeSvg = ({ value, size = 200 }: QrCodeSvgProps) => {
	const matrix = useMemo(() => {
		if (!value) return null
		const qr = QRCode.create(value, { errorCorrectionLevel: "M" })
		return qr.modules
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
		<svg
			width={size}
			height={size}
			viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
			className="rounded-md bg-white p-2 shadow-sm"
			role="img"
			aria-label="QR Code de pareamento"
		>
			<rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
			<path d={rects.join("")} fill="#0a0a0a" />
		</svg>
	)
}
