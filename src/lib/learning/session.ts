import type { AstroCookies } from "astro";

/**
 * Learner sessions are signed cookies, independent of EmDash's editor login.
 * The payload names the learner (their checkout email) and nothing else.
 */

export const LEARNER_COOKIE = "omf_learn";
const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 30;

export interface LearnerSession {
	email: string;
	/** Unix seconds. */
	exp: number;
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
		for (let index = 0; index < binary.length; index += 1) {
			bytes[index] = binary.charCodeAt(index);
		}
		return bytes;
	} catch {
		return null;
	}
}

async function keyFor(secret: string): Promise<CryptoKey> {
	return crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign", "verify"],
	);
}

export async function signLearnerSession(
	email: string,
	secret: string,
	ttlSeconds = DEFAULT_TTL_SECONDS,
	now = Date.now(),
): Promise<string> {
	const payload: LearnerSession = {
		email: email.trim().toLowerCase(),
		exp: Math.floor(now / 1000) + ttlSeconds,
	};
	const body = base64url(encoder.encode(JSON.stringify(payload)));
	const signature = await crypto.subtle.sign(
		"HMAC",
		await keyFor(secret),
		encoder.encode(body),
	);
	return `${body}.${base64url(new Uint8Array(signature))}`;
}

export async function verifyLearnerSession(
	token: string | null | undefined,
	secret: string,
	now = Date.now(),
): Promise<LearnerSession | null> {
	if (!token) return null;
	const [body, signature] = token.split(".");
	if (!body || !signature) return null;

	const signatureBytes = fromBase64url(signature);
	if (!signatureBytes) return null;

	const valid = await crypto.subtle.verify(
		"HMAC",
		await keyFor(secret),
		signatureBytes as unknown as BufferSource,
		encoder.encode(body),
	);
	if (!valid) return null;

	const payloadBytes = fromBase64url(body);
	if (!payloadBytes) return null;

	try {
		const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as
			| LearnerSession
			| null;
		if (!payload?.email || typeof payload.exp !== "number") return null;
		if (payload.exp * 1000 <= now) return null;
		return payload;
	} catch {
		return null;
	}
}

export function learnerCookieOptions(isDev: boolean, maxAge = DEFAULT_TTL_SECONDS) {
	return {
		path: "/",
		httpOnly: true,
		sameSite: "lax" as const,
		secure: !isDev,
		maxAge,
	};
}

/** The signed-in learner's email, or null. */
export async function readLearnerEmail(
	cookies: AstroCookies,
	secret: string | undefined,
): Promise<string | null> {
	if (!secret) return null;
	const session = await verifyLearnerSession(
		cookies.get(LEARNER_COOKIE)?.value,
		secret,
	);
	return session?.email ?? null;
}

/** Constant-time-ish comparison for the reporting token. */
export function tokensMatch(
	provided: string | null | undefined,
	expected: string | null | undefined,
): boolean {
	if (!provided || !expected) return false;
	if (provided.length !== expected.length) return false;
	let difference = 0;
	for (let index = 0; index < provided.length; index += 1) {
		difference |= provided.charCodeAt(index) ^ expected.charCodeAt(index);
	}
	return difference === 0;
}
