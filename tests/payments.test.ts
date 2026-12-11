import { describe, expect, it, vi } from "vitest";
import {
	createCheckoutSession,
	listPaidTiers,
	resolvePaidTier,
} from "../src/lib/payments";

describe("resolvePaidTier", () => {
	it("is unavailable with an empty environment", () => {
		expect(resolvePaidTier("workplace", {})).toBeNull();
	});

	it("uses a payment link without needing the secret key", () => {
		const tier = resolvePaidTier("workplace", {
			STRIPE_PAYMENT_LINK_WORKPLACE: "https://buy.stripe.com/test_123",
		});

		expect(tier?.paymentLink).toBe("https://buy.stripe.com/test_123");
	});

	it("rejects a payment link that is not Stripe over https", () => {
		expect(
			resolvePaidTier("workplace", {
				STRIPE_PAYMENT_LINK_WORKPLACE: "http://buy.stripe.com/test_123",
			}),
		).toBeNull();
		expect(
			resolvePaidTier("workplace", {
				STRIPE_PAYMENT_LINK_WORKPLACE: "https://example.com/pay",
			}),
		).toBeNull();
	});

	it("needs the secret key before offering direct Checkout", () => {
		expect(
			resolvePaidTier("workplace", { STRIPE_AMOUNT_WORKPLACE: "15000" }),
		).toBeNull();

		const tier = resolvePaidTier("workplace", {
			STRIPE_AMOUNT_WORKPLACE: "15000",
			STRIPE_SECRET_KEY: "sk_test_123",
		});
		expect(tier?.amount).toBe(15000);
	});

	it("ignores a malformed amount", () => {
		expect(
			resolvePaidTier("workplace", {
				STRIPE_AMOUNT_WORKPLACE: "fifteen",
				STRIPE_SECRET_KEY: "sk_test_123",
			}),
		).toBeNull();
	});

	it("prefers a Price ID over an amount", () => {
		const tier = resolvePaidTier("workplace", {
			STRIPE_PRICE_WORKPLACE: "price_123",
			STRIPE_AMOUNT_WORKPLACE: "15000",
			STRIPE_SECRET_KEY: "sk_test_123",
		});
		expect(tier?.priceId).toBe("price_123");
		expect(tier?.amount).toBeUndefined();
	});
});

describe("listPaidTiers", () => {
	it("hides unconfigured tiers", () => {
		expect(listPaidTiers({})).toEqual([]);
		expect(
			listPaidTiers({ STRIPE_PAYMENT_LINK_WORKPLACE: "https://buy.stripe.com/x" }),
		).toHaveLength(1);
	});
});

describe("createCheckoutSession", () => {
	it("creates a GBP session with an amount and safe return URLs", async () => {
		let body: URLSearchParams | undefined;
		const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
			body = init?.body as URLSearchParams;
			return new Response(JSON.stringify({ url: "https://checkout.stripe.com/c/pay/1" }), {
				status: 200,
				headers: { "Content-Type": "application/json" },
			});
		});

		const url = await createCheckoutSession(
			{
				id: "workplace",
				name: "Workplace workshop",
				description: "Tailored session",
				amount: 15000,
			},
			{
				origin: "https://openmind.foundation",
				secretKey: "sk_test_123",
				fetchImpl: fetchImpl as unknown as typeof fetch,
			},
		);

		expect(url).toBe("https://checkout.stripe.com/c/pay/1");
		expect(body?.get("mode")).toBe("payment");
		expect(body?.get("line_items[0][price_data][currency]")).toBe("gbp");
		expect(body?.get("line_items[0][price_data][unit_amount]")).toBe("15000");
		expect(body?.get("success_url")).toContain(
			"https://openmind.foundation/booking/success?session_id=",
		);
		expect(body?.get("cancel_url")).toBe(
			"https://openmind.foundation/book?cancelled=1",
		);
		expect(body?.get("metadata[tier]")).toBe("workplace");
	});

	it("uses a Stripe Price when one is configured", async () => {
		let body: URLSearchParams | undefined;
		const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
			body = init?.body as URLSearchParams;
			return new Response(JSON.stringify({ url: "https://checkout.stripe.com/c/pay/2" }), {
				status: 200,
			});
		});

		await createCheckoutSession(
			{ id: "workplace", name: "Workshop", description: "x", priceId: "price_123" },
			{
				origin: "https://openmind.foundation",
				secretKey: "sk_test_123",
				fetchImpl: fetchImpl as unknown as typeof fetch,
			},
		);

		expect(body?.get("line_items[0][price]")).toBe("price_123");
		expect(body?.get("line_items[0][price_data][unit_amount]")).toBeNull();
	});

	it("throws when Stripe does not return a URL", async () => {
		const fetchImpl = vi.fn(async () =>
			new Response(JSON.stringify({ error: { message: "bad key" } }), {
				status: 401,
			}),
		);

		await expect(
			createCheckoutSession(
				{ id: "workplace", name: "Workshop", description: "x", amount: 1000 },
				{
					origin: "https://openmind.foundation",
					secretKey: "sk_test_123",
					fetchImpl: fetchImpl as unknown as typeof fetch,
				},
			),
		).rejects.toThrow("bad key");
	});
});
