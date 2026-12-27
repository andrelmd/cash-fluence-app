import dayjs, { Dayjs } from "dayjs"
import { LessThan } from "../../database/operators/query-operators.helper"
import { Logger } from "../../logger/interfaces/logger.interface"
import { LockRepository } from "../entities/lock-repository"

export class LockService {
	constructor(
		private readonly lockRepository: LockRepository,
		private readonly logger: Logger,
		private readonly now: () => Dayjs = dayjs
	) {}

	async acquireLock(key: string): Promise<boolean> {
		const expiresAt = this.now().endOf("day")

		const result = await this.lockRepository.upsert({
			conflictTarget: ["key"],
			data: {
				key,
				expiresAt,
			},
			where: {
				expiresAt: LessThan(expiresAt),
			},
		})

		if (result.rowsAffected > 0) {
			this.logger.info(`LockService: Lock for key '${key}' acquired successfully.`)
			return true
		}

		this.logger.info(`LockService: Lock for key '${key}' is still valid for today. Not acquiring.`)
		return false
	}

	async releaseLock(key: string): Promise<void> {
		await this.lockRepository.delete({ where: { key } })
		this.logger.info(`LockService: Lock for key '${key}' released.`)
	}
}
