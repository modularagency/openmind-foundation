import { describe, expect, it } from "vitest";
import { verifyStripeSignature } from "../src/lib/stripe-signature";

const encoder = new TextEncoder();
const secret = "whsec_test_123";

async function sign(
	payload: string,
	timestamp: number,
	key = secret,
): Promise<string> {
	const cryptoKey = await crypto.subtle.importKey(
		"raw",
		encoder.encode(key),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const digest = new Uint8Array(
		await crypto.subtle.sign(
			"HMAC",
			cryptoKey,
			encoder.encode(`${timestamp}.${payload}`),
		),
	);
	const hex = Array.from(digest)
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("");
	return `t=${timestamp},v1=${hex}`;
}

const payload = '{"id":"evt_1","type":"checkout.session.completed"}';
const now = 1_700_000_000_000;
const timestamp = Math.floor(now / 1000);

describe("verifyStripeSignature", () => {
	it("accepts a correctly signed payload", async () => {
		const header = await sign(payload, timestamp);
		await expect(
			verifyStripeSignature({ payload, header, secret, now }),
		).resolves.toBe(true);
	});

	it("rejects a tampered payload", async () => {
		const header = await sign(payload, timestamp);
		await expect(
			verifyStripeSignature({
				payload: `${payload} `,
				header,
				secret,
				now,
			}),
		).resolves.toBe(false);
	});

	it("rejects the wrong secret", async () => {
		const header = await sign(payload, timestamp, "whsec_wrong");
		await expect(
			verifyStripeSignature({ payload, header, secret, now }),
		).resolves.toBe(false);
	});

	it("rejects a stale timestamp outside the tolerance", async () => {
		const old = timestamp - 600;
		const header = await sign(payload, old);
		await expect(
			verifyStripeSignature({ payload, header, secret, now }),
		).resolves.toBe(false);
	});

	it("rejects missing or malformed headers", async () => {
		await expect(
			verifyStripeSignature({ payload, header: null, secret, now }),
		).resolves.toBe(false);
		await expect(
			verifyStripeSignature({ payload, header: "v1=abc", secret, now }),
		).resolves.toBe(false);
		await expect(
			verifyStripeSignature({ payload, header: "t=abc,v1=zz", secret, now }),
		).resolves.toBe(false);
	});
});
