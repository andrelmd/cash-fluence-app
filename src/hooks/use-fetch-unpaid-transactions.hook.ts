import { useQuery } from "@tanstack/react-query"
import { Dayjs } from "dayjs"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { transactionsService } from "../transactions/services/transactions-service-impl"

export const useFetchUnpaidTransactions = (endDate?: Dayjs) => {
	const endDateKey = endDate?.format("YYYY-MM-DD")

	return useQuery({
		queryKey: [UseQueryKeys.TRANSACTIONS, "unpaid", endDateKey],
		queryFn: () => transactionsService.getUnpaidTransactionsUntil(endDate!),
		enabled: endDateKey !== undefined,
	})
}
