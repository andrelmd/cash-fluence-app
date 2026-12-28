import { describe, expect, it } from "vitest"
import { compareHlc, HlcClock, maxHlc, parseHlc } from "./hlc-clock.helper"

describe("HlcClock", () => {
	it("generates strictly monotonic HLC strings even when wall clock goes backwards", () => {
		let now = 1_700_000_000_000
		const clock = new HlcClock("device-a", "", () => now)

		const h1 = clock.now()
		const h2 = clock.now()
		now -= 5_000
		const h3 = clock.now()

		expect(compareHlc(h1, h2)).toBeLessThan(0)
		expect(compareHlc(h2, h3)).toBeLessThan(0)
		expect(parseHlc(h3)?.deviceId).toBe("device-a")
	})

	it("advances past a remote HLC that is ahead of local clock", () => {
		const clock = new HlcClock("device-a", "", () => 1_700_000_000_000)
		const remoteAhead = "0001700000099000-0005-device-b"

		const received = clock.receive(remoteAhead)
		expect(compareHlc(received, remoteAhead)).toBeGreaterThan(0)
		expect(parseHlc(received)?.timestampMs).toBe(1_700_000_099_000)
		expect(parseHlc(received)?.counter).toBe(6)
	})

	it("breaks ties deterministically by deviceId", () => {
		const a = "0001700000000000-0001-device-a"
		const b = "0001700000000000-0001-device-b"

		expect(compareHlc(a, b)).toBeLessThan(0)
		expect(compareHlc(b, a)).toBeGreaterThan(0)
		expect(maxHlc(a, b)).toBe(b)
	})
})
