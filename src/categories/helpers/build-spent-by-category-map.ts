import { IProjectedVsRealizedData } from "../../helpers/projected-vs-realized-calculation"

export function buildSpentByCategoryMap(data: IProjectedVsRealizedData[]): Map<string, number> {
	return new Map(data.map((item) => [item.category, item.projected || 0]))
}
