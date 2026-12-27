import dayjs, { Dayjs } from "dayjs"
import { LessThan } from "../../database/operators/query-operators.helper"
import { Logger } from "../../logger/logger.service"
import { LockRepository } from "../entities/lock-repository"

export class LockService {
	constructor(
		private readonly lockRepository: LockRepository,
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
			Logger.info(`LockService: Lock for key '${key}' acquired successfully.`)
			return true
		}

		Logger.info(`LockService: Lock for key '${key}' is still valid for today. Not acquiring.`)
		return false
	}

	async releaseLock(key: string): Promise<void> {
		await this.lockRepository.delete({ where: { key } })
		Logger.info(`LockService: Lock for key '${key}' released.`)
	}
}
