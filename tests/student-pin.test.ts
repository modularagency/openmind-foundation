import { describe, expect, it } from "vitest";
import {
	PIN_ATTEMPT_LIMIT,
	PIN_LOCK_SECONDS,
	evaluatePinGate,
	nextFailedPinState,
	studentCookieHeader,
	studentPinFromEnv,
} from "../src/lib/student-pin";

describe("student PIN gate", () => {
	it("allows the first attempt and locks after the limit", () => {
		const now = 1_000_000;
		let state = evaluatePinGate(null, now).state;
		for (let attempt = 1; attempt < PIN_ATTEMPT_LIMIT; attempt += 1) {
			const result = nextFailedPinState(state, now);
			expect(result.allowed).toBe(true);
			state = result.state;
		}
		const locked = nextFailedPinState(state, now);
		expect(locked.allowed).toBe(false);
		expect(locked.retryAfter).toBe(PIN_LOCK_SECONDS);
		expect(locked.state.lockedUntil).toBe(now + PIN_LOCK_SECONDS);
		expect(evaluatePinGate(locked.state, now).allowed).toBe(false);
		expect(evaluatePinGate(locked.state, now + PIN_LOCK_SECONDS + 1).allowed).toBe(true);
	});

	it("resets the counter after the window expires", () => {
		const state = { attempts: 4, windowStart: 1000, lockedUntil: 0 };
		const result = evaluatePinGate(state, 1000 + 15 * 60 + 1);
		expect(result.allowed).toBe(true);
		expect(result.state.attempts).toBe(0);
	});

	it("uses a six-digit env PIN with a safe server fallback", () => {
		expect(studentPinFromEnv({ STUDENT_PIN: "123456" })).toBe("123456");
		expect(studentPinFromEnv({ STUDENT_PIN: "bad" })).toBe("291178");
	});

	it("creates an HTTP-only secure session cookie in production", () => {
		const header = studentCookieHeader("token", { isDev: false });
		expect(header).toContain("omf_student=token");
		expect(header).toContain("HttpOnly");
		expect(header).toContain("SameSite=Lax");
		expect(header).toContain("Secure");
	});
});
