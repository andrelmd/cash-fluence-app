import { useQuery } from "@tanstack/react-query"
import { Dayjs } from "dayjs"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export const useFetchOpeningBalance = (startDate?: Dayjs) => {
	const { transactionsService } = useCoreServices()
	const startDateKey = startDate?.format("YYYY-MM-DD")

	return useQuery({
		queryKey: [UseQueryKeys.TRANSACTIONS, "opening-balance", startDateKey],
		queryFn: () => transactionsService.getPaidBalanceBefore(startDate!),
		enabled: startDateKey !== undefined,
	})
}
