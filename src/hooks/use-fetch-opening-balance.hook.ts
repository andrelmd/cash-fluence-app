import { useQuery } from "@tanstack/react-query"
import { Dayjs } from "dayjs"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { transactionsService } from "../transactions/services/transactions-service-impl"

export const useFetchOpeningBalance = (startDate?: Dayjs) => {
	const startDateKey = startDate?.format("YYYY-MM-DD")

	return useQuery({
		queryKey: [UseQueryKeys.TRANSACTIONS, "opening-balance", startDateKey],
		queryFn: () => transactionsService.getPaidBalanceBefore(startDate!),
		enabled: startDateKey !== undefined,
	})
}
