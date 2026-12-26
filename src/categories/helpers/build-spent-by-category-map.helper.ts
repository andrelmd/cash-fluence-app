import { ProjectedVsRealizedData } from "../../helpers/projected-vs-realized-calculation.helper"

export function buildSpentByCategoryMap(data: ProjectedVsRealizedData[]): Map<string, number> {
	return new Map(data.map((item) => [item.category, item.projected || 0]))
}
