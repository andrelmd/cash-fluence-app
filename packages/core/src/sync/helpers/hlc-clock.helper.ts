const TIMESTAMP_PAD_LENGTH = 16
const COUNTER_PAD_LENGTH = 4
const HLC_SEPARATOR = "-"

export interface ParsedHlc {
	timestampMs: number
	counter: number
	deviceId: string
}

export function formatHlc(timestampMs: number, counter: number, deviceId: string): string {
	const ts = Math.max(0, Math.floor(timestampMs)).toString().padStart(TIMESTAMP_PAD_LENGTH, "0")
	const ctr = Math.max(0, Math.floor(counter)).toString(16).padStart(COUNTER_PAD_LENGTH, "0")
	return `${ts}${HLC_SEPARATOR}${ctr}${HLC_SEPARATOR}${deviceId}`
}

export function parseHlc(hlc: string): ParsedHlc | null {
	if (!hlc) return null
	const firstSep = hlc.indexOf(HLC_SEPARATOR)
	if (firstSep === -1) return null
	const secondSep = hlc.indexOf(HLC_SEPARATOR, firstSep + 1)
	if (secondSep === -1) return null

	const tsStr = hlc.slice(0, firstSep)
	const ctrStr = hlc.slice(firstSep + 1, secondSep)
	const deviceId = hlc.slice(secondSep + 1)

	const timestampMs = Number.parseInt(tsStr, 10)
	const counter = Number.parseInt(ctrStr, 16)
	if (!Number.isFinite(timestampMs) || !Number.isFinite(counter) || !deviceId) {
		return null
	}

	return { timestampMs, counter, deviceId }
}

export function compareHlc(a: string, b: string): number {
	if (a === b) return 0
	if (!a) return -1
	if (!b) return 1

	const parsedA = parseHlc(a)
	const parsedB = parseHlc(b)

	if (!parsedA || !parsedB) {
		return a < b ? -1 : 1
	}

	if (parsedA.timestampMs !== parsedB.timestampMs) {
		return parsedA.timestampMs < parsedB.timestampMs ? -1 : 1
	}

	if (parsedA.counter !== parsedB.counter) {
		return parsedA.counter < parsedB.counter ? -1 : 1
	}

	if (parsedA.deviceId !== parsedB.deviceId) {
		return parsedA.deviceId < parsedB.deviceId ? -1 : 1
	}

	return 0
}

export function maxHlc(a: string, b: string): string {
	return compareHlc(a, b) >= 0 ? a : b
}

export class HlcClock {
	private lastTimestampMs = 0
	private counter = 0

	constructor(
		private readonly deviceId: string,
		initialHlc = "",
		private readonly nowMs: () => number = () => Date.now()
	) {
		const parsed = parseHlc(initialHlc)
		if (parsed) {
			this.lastTimestampMs = parsed.timestampMs
			this.counter = parsed.counter
		}
	}

	getDeviceId(): string {
		return this.deviceId
	}

	getCurrent(): string {
		if (this.lastTimestampMs === 0 && this.counter === 0) {
			return ""
		}
		return formatHlc(this.lastTimestampMs, this.counter, this.deviceId)
	}

	now(): string {
		const physical = this.nowMs()
		if (physical > this.lastTimestampMs) {
			this.lastTimestampMs = physical
			this.counter = 0
		} else {
			this.counter += 1
		}
		return formatHlc(this.lastTimestampMs, this.counter, this.deviceId)
	}

	receive(remoteHlc: string): string {
		const remote = parseHlc(remoteHlc)
		if (!remote) {
			return this.now()
		}

		const physical = this.nowMs()
		const nextTimestamp = Math.max(this.lastTimestampMs, remote.timestampMs, physical)

		if (nextTimestamp === this.lastTimestampMs && nextTimestamp === remote.timestampMs) {
			this.counter = Math.max(this.counter, remote.counter) + 1
		} else if (nextTimestamp === this.lastTimestampMs) {
			this.counter += 1
		} else if (nextTimestamp === remote.timestampMs) {
			this.counter = remote.counter + 1
		} else {
			this.counter = 0
		}

		this.lastTimestampMs = nextTimestamp
		return formatHlc(this.lastTimestampMs, this.counter, this.deviceId)
	}
}
