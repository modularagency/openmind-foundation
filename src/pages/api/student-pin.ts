import type { APIRoute } from "astro";
import { mergeEnv } from "../../lib/payments";
import {
	STUDENT_COOKIE,
	attemptKeyForRequest,
	clearPinAttempts,
	clearStudentCookieHeader,
	recordPinFailure,
	readPinState,
	safeEqual,
	signStudentSession,
	studentCookieHeader,
	studentPinFromEnv,
	studentSecretFromEnv,
	verifyStudentSession,
	type PinAttemptDatabase,
	type PinGateState,
} from "../../lib/student-pin";
import { workerBindings } from "../../lib/worker-env";

export const prerender = false;

const json = (body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
			...extraHeaders,
		},
	});

const envRecord = () =>
	(mergeEnv(workerBindings) ?? {}) as unknown as Record<string, unknown>;

export const GET: APIRoute = async ({ cookies }) => {
	const env = envRecord();
	const authenticated = await verifyStudentSession(
		cookies.get(STUDENT_COOKIE)?.value,
		studentSecretFromEnv(env),
	);
	return json({ authenticated });
};

export const POST: APIRoute = async ({ request }) => {
	const env = envRecord();
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return json({ error: "invalid" }, 400);
	}

	const db =
		(env.DB as PinAttemptDatabase | undefined) ??
		((workerBindings as { DB?: PinAttemptDatabase } | undefined)?.DB ?? null);
	const now = Math.floor(Date.now() / 1000);
	const key = await attemptKeyForRequest(request);
	const gate = await readPinState(db, key, now);

	if (!gate.allowed) {
		return json(
			{ error: "rate_limited", retryAfter: gate.retryAfter },
			429,
			{ "Retry-After": String(gate.retryAfter) },
		);
	}

	const pin = String((payload as { pin?: unknown } | null)?.pin ?? "").replace(/\D/g, "");
	if (!/^\d{6}$/.test(pin)) {
		const fail = await recordPinFailure(db, key, gate.state, now);
		return json(
			{ error: fail.allowed ? "invalid" : "rate_limited", retryAfter: fail.retryAfter },
			fail.allowed ? 401 : 429,
			fail.allowed ? {} : { "Retry-After": String(fail.retryAfter) },
		);
	}

	const expected = studentPinFromEnv(env);
	if (safeEqual(pin, expected)) {
		await clearPinAttempts(db, key);
		const token = await signStudentSession(studentSecretFromEnv(env));
		return json(
			{ ok: true },
			200,
			{ "Set-Cookie": studentCookieHeader(token, { isDev: import.meta.env.DEV }) },
		);
	}

	const fail = await recordPinFailure(db, key, gate.state as PinGateState, now);
	return json(
		{ error: fail.allowed ? "invalid" : "rate_limited", retryAfter: fail.retryAfter },
		fail.allowed ? 401 : 429,
		fail.allowed ? {} : { "Retry-After": String(fail.retryAfter) },
	);
};

export const DELETE: APIRoute = async () => {
	return json({ ok: true }, 200, { "Set-Cookie": clearStudentCookieHeader(import.meta.env.DEV) });
};
