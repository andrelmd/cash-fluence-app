import { type Color } from "@cash-fluence/core"

export interface CategoryColorEntry {
	swatchClass: string
	hex: string
}

export const CATEGORY_COLOR_MAP: Record<Color, CategoryColorEntry> = {
	red: { swatchClass: "bg-red-500", hex: "#ef4444" },
	orange: { swatchClass: "bg-orange-500", hex: "#f97316" },
	amber: { swatchClass: "bg-amber-500", hex: "#f59e0b" },
	yellow: { swatchClass: "bg-yellow-500", hex: "#eab308" },
	lime: { swatchClass: "bg-lime-500", hex: "#84cc16" },
	green: { swatchClass: "bg-green-500", hex: "#22c55e" },
	emerald: { swatchClass: "bg-emerald-500", hex: "#10b981" },
	teal: { swatchClass: "bg-teal-500", hex: "#14b8a6" },
	cyan: { swatchClass: "bg-cyan-500", hex: "#06b6d4" },
	sky: { swatchClass: "bg-sky-500", hex: "#0ea5e9" },
	blue: { swatchClass: "bg-blue-500", hex: "#3b82f6" },
	indigo: { swatchClass: "bg-indigo-500", hex: "#6366f1" },
	violet: { swatchClass: "bg-violet-500", hex: "#8b5cf6" },
	purple: { swatchClass: "bg-purple-500", hex: "#a855f7" },
	fuchsia: { swatchClass: "bg-fuchsia-500", hex: "#d946ef" },
	pink: { swatchClass: "bg-pink-500", hex: "#ec4899" },
	rose: { swatchClass: "bg-rose-500", hex: "#f43f5e" },
}
