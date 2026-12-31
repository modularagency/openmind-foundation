/**
 * Shared six-digit Learning Hub passcode. This is deliberately not a personal
 * account: it gates the /learn hub, uses a signed HTTP-only cookie, and
 * rate-limits failed attempts in D1 (with an in-memory fallback for previews).
 */

export const STUDENT_COOKIE = "omf_student";
export const STUDENT_SESSION_SECONDS = 60 * 60 * 12;
export const PIN_ATTEMPT_LIMIT = 5;
export const PIN_WINDOW_SECONDS = 15 * 60;
export const PIN_LOCK_SECONDS = 15 * 60;

export interface PinAttemptDatabase {
	prepare(query: string): {
		bind(...values: unknown[]): {
			run(): Promise<unknown>;
			first<T = unknown>(): Promise<T | null>;
		};
		run(): Promise<unknown>;
		first<T = unknown>(): Promise<T | null>;
	};
}

const encoder = new TextEncoder();

function base64url(bytes: Uint8Array): string {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(value: string): Uint8Array | null {
	const normalised = value.replace(/-/g, "+").replace(/_/g, "/");
	const padded = normalised + "=".repeat((4 - (normalised.length % 4)) % 4);
	try {
		const binary = atob(padded);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
		return bytes;
	} catch {
		return null;
	}
}

async function hmacKey(secret: string): Promise<CryptoKey> {
	return crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign", "verify"],
	);
}

export function studentPinFromEnv(env: Record<string, unknown> | undefined): string {
	const raw = env?.STUDENT_PIN ?? env?.STUDENT_LOGIN_PIN ?? "291178";
	const pin = String(raw).trim();
	return /^\d{6}$/.test(pin) ? pin : "291178";
}

export function studentSecretFromEnv(env: Record<string, unknown> | undefined): string {
	return String(
		env?.STUDENT_PIN_SECRET ??
			env?.LEARNING_SESSION_SECRET ??
			env?.EMDASH_ENCRYPTION_KEY ??
			"openmind-student-login-preview-secret",
	);
}

export async function signStudentSession(
	secret: string,
	ttlSeconds = STUDENT_SESSION_SECONDS,
	now = Date.now(),
): Promise<string> {
	const body = base64url(
		encoder.encode(JSON.stringify({ sub: "student", exp: Math.floor(now / 1000) + ttlSeconds })),
	);
	const signature = await crypto.subtle.sign(
		"HMAC",
		await hmacKey(secret),
		encoder.encode(body),
	);
	return `${body}.${base64url(new Uint8Array(signature))}`;
}

export async function verifyStudentSession(
	token: string | null | undefined,
	secret: string,
	now = Date.now(),
): Promise<boolean> {
	if (!token) return false;
	const [body, signature] = token.split(".");
	if (!body || !signature) return false;
	const signatureBytes = fromBase64url(signature);
	if (!signatureBytes) return false;
	const valid = await crypto.subtle.verify(
		"HMAC",
		await hmacKey(secret),
		signatureBytes as unknown as BufferSource,
		encoder.encode(body),
	);
	if (!valid) return false;
	const payloadBytes = fromBase64url(body);
	if (!payloadBytes) return false;
	try {
		const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
			sub?: string;
			exp?: number;
		};
		return payload?.sub === "student" && typeof payload.exp === "number" && payload.exp * 1000 > now;
	} catch {
		return false;
	}
}

export function studentCookieHeader(
	token: string,
	options: { isDev: boolean; maxAge?: number } = { isDev: false },
): string {
	const parts = [
		`${STUDENT_COOKIE}=${token}`,
		"Path=/",
		"HttpOnly",
		"SameSite=Lax",
		`Max-Age=${options.maxAge ?? STUDENT_SESSION_SECONDS}`,
	];
	if (!options.isDev) parts.push("Secure");
	return parts.join("; ");
}

export function clearStudentCookieHeader(isDev: boolean): string {
	return studentCookieHeader("", { isDev, maxAge: 0 });
}

export function safeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

export interface PinGateState {
	attempts: number;
	windowStart: number;
	lockedUntil: number;
}

export interface PinGateResult {
	allowed: boolean;
	retryAfter: number;
	state: PinGateState;
}

/** Pure gate evaluation so the rate-limit rule can be unit tested. */
export function evaluatePinGate(
	state: PinGateState | null,
	nowSeconds: number,
): PinGateResult {
	if (!state) {
		return { allowed: true, retryAfter: 0, state: { attempts: 0, windowStart: nowSeconds, lockedUntil: 0 } };
	}
	if (state.lockedUntil > nowSeconds) {
		return { allowed: false, retryAfter: state.lockedUntil - nowSeconds, state };
	}
	if (nowSeconds - state.windowStart >= PIN_WINDOW_SECONDS) {
		return { allowed: true, retryAfter: 0, state: { attempts: 0, windowStart: nowSeconds, lockedUntil: 0 } };
	}
	return { allowed: true, retryAfter: 0, state };
}

export function nextFailedPinState(
	state: PinGateState,
	nowSeconds: number,
): PinGateResult {
	const attempts = state.attempts + 1;
	if (attempts >= PIN_ATTEMPT_LIMIT) {
		const lockedUntil = nowSeconds + PIN_LOCK_SECONDS;
		return {
			allowed: false,
			retryAfter: PIN_LOCK_SECONDS,
			state: { attempts, windowStart: state.windowStart, lockedUntil },
		};
	}
	return {
		allowed: true,
		retryAfter: 0,
		state: { attempts, windowStart: state.windowStart, lockedUntil: 0 },
	};
}

export async function attemptKeyForRequest(request: Request): Promise<string> {
	const ip =
		request.headers.get("cf-connecting-ip") ??
		request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
		"unknown";
	const digest = await crypto.subtle.digest("SHA-256", encoder.encode(ip));
	const hex = Array.from(new Uint8Array(digest))
		.slice(0, 12)
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("");
	return `pin:${hex}`;
}

export async function ensurePinAttemptTable(db: PinAttemptDatabase): Promise<void> {
	await db
		.prepare(
			`CREATE TABLE IF NOT EXISTS pin_attempts (
				key TEXT PRIMARY KEY,
				attempts INTEGER NOT NULL,
				window_start INTEGER NOT NULL,
				locked_until INTEGER NOT NULL
			)`,
		)
		.run();
}

const memoryAttempts = new Map<string, PinGateState>();

export async function readPinState(
	db: PinAttemptDatabase | null,
	key: string,
	nowSeconds: number,
): Promise<PinGateResult> {
	if (!db) {
		const state = memoryAttempts.get(key) ?? null;
		return evaluatePinGate(state, nowSeconds);
	}
	await ensurePinAttemptTable(db);
	const row = await db
		.prepare("SELECT attempts, window_start, locked_until FROM pin_attempts WHERE key = ? LIMIT 1")
		.bind(key)
		.first<{ attempts: number; window_start: number; locked_until: number }>();
	const state = row
		? { attempts: Number(row.attempts), windowStart: Number(row.window_start), lockedUntil: Number(row.locked_until) }
		: null;
	return evaluatePinGate(state, nowSeconds);
}

export async function recordPinFailure(
	db: PinAttemptDatabase | null,
	key: string,
	previous: PinGateState,
	nowSeconds: number,
): Promise<PinGateResult> {
	const next = nextFailedPinState(previous, nowSeconds);
	if (!db) {
		memoryAttempts.set(key, next.state);
		return next;
	}
	await ensurePinAttemptTable(db);
	await db
		.prepare(
			`INSERT INTO pin_attempts (key, attempts, window_start, locked_until)
			VALUES (?, ?, ?, ?)
			ON CONFLICT(key) DO UPDATE SET
				attempts = excluded.attempts,
				window_start = excluded.window_start,
				locked_until = excluded.locked_until`,
		)
		.bind(key, next.state.attempts, next.state.windowStart, next.state.lockedUntil)
		.run();
	return next;
}

export async function clearPinAttempts(
	db: PinAttemptDatabase | null,
	key: string,
): Promise<void> {
	if (!db) {
		memoryAttempts.delete(key);
		return;
	}
	await ensurePinAttemptTable(db);
	await db.prepare("DELETE FROM pin_attempts WHERE key = ?").bind(key).run();
}
