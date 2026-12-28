import { useQuery } from "@tanstack/react-query"
import { Dayjs } from "dayjs"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export const useFetchUnpaidTransactions = (endDate?: Dayjs) => {
	const { transactionsService } = useCoreServices()
	const endDateKey = endDate?.format("YYYY-MM-DD")

	return useQuery({
		queryKey: [UseQueryKeys.TRANSACTIONS, "unpaid", endDateKey],
		queryFn: () => transactionsService.getUnpaidTransactionsUntil(endDate!),
		enabled: endDateKey !== undefined,
	})
}
