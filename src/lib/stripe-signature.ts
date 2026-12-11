const encoder = new TextEncoder();

function hexToBytes(hex: string): Uint8Array | null {
	if (hex.length % 2 !== 0) return null;
	const bytes = new Uint8Array(hex.length / 2);
	for (let index = 0; index < bytes.length; index += 1) {
		const value = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
		if (Number.isNaN(value)) return null;
		bytes[index] = value;
	}
	return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
	if (a.length !== b.length) return false;
	let difference = 0;
	for (let index = 0; index < a.length; index += 1) {
		difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
	}
	return difference === 0;
}

export interface SignatureCheck {
	payload: string;
	header: string | null;
	secret: string;
	toleranceSeconds?: number;
	now?: number;
}

/**
 * Verify a Stripe `Stripe-Signature` header with Web Crypto, as available on
 * Cloudflare Workers. Stripe signs `${timestamp}.${rawBody}` with HMAC-SHA256.
 */
export async function verifyStripeSignature({
	payload,
	header,
	secret,
	toleranceSeconds = 300,
	now = Date.now(),
}: SignatureCheck): Promise<boolean> {
	if (!header || !secret) return false;

	let timestamp: number | undefined;
	const signatures: Uint8Array[] = [];

	for (const part of header.split(",")) {
		const [key, value] = part.trim().split("=", 2);
		if (!key || !value) continue;
		if (key === "t") {
			timestamp = Number(value);
		} else if (key === "v1") {
			const bytes = hexToBytes(value);
			if (bytes) signatures.push(bytes);
		}
	}

	if (!timestamp || !Number.isFinite(timestamp) || signatures.length === 0) {
		return false;
	}

	if (Math.abs(now / 1000 - timestamp) > toleranceSeconds) return false;

	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);

	const digest = new Uint8Array(
		await crypto.subtle.sign(
			"HMAC",
			key,
			encoder.encode(`${timestamp}.${payload}`),
		),
	);

	return signatures.some((signature) => constantTimeEqual(signature, digest));
}
