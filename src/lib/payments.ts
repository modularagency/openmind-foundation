export type PaymentEnv = Record<string, string | undefined>;

export interface PaidTierDefinition {
	id: string;
	name: string;
	description: string;
	priceEnv: string;
	amountEnv: string;
	linkEnv: string;
}

export interface PaidTier {
	id: string;
	name: string;
	description: string;
	/** Price in pence, when configured with an amount rather than a Stripe Price. */
	amount?: number;
	priceId?: string;
	paymentLink?: string;
}

/**
 * Paid options. Community sessions stay free; this is the workplace workshop.
 * Configure any one of the three env vars per tier to switch it on:
 *
 *   STRIPE_PAYMENT_LINK_WORKPLACE  https://buy.stripe.com/...
 *   STRIPE_PRICE_WORKPLACE         price_...
 *   STRIPE_AMOUNT_WORKPLACE        15000  (pence, GBP)
 *
 * Amount and Price options also need STRIPE_SECRET_KEY for Checkout.
 */
export const PAID_TIERS: PaidTierDefinition[] = [
	{
		id: "workplace",
		name: "Workplace workshop",
		description:
			"A practical session for your team, tailored to the tools and policies you actually use.",
		priceEnv: "STRIPE_PRICE_WORKPLACE",
		amountEnv: "STRIPE_AMOUNT_WORKPLACE",
		linkEnv: "STRIPE_PAYMENT_LINK_WORKPLACE",
	},
];

/**
 * Merge Worker bindings/secrets (from `virtual:emdash/env`) with process.env
 * and the build-time env, so `astro dev`, `wrangler dev` and production all
 * resolve the same keys. Bindings win.
 */
export function mergeEnv(
	bindings?: Record<string, unknown> | null,
): PaymentEnv {
	const buildEnv = (import.meta.env ?? {}) as Record<string, unknown>;
	const processEnv =
		typeof process !== "undefined" ? (process.env as PaymentEnv) : {};

	return {
		...(buildEnv as PaymentEnv),
		...processEnv,
		...(bindings as PaymentEnv | undefined),
	};
}

function isStripeUrl(value: string): boolean {
	try {
		const url = new URL(value);
		return (
			url.protocol === "https:" &&
			(url.hostname === "stripe.com" || url.hostname.endsWith(".stripe.com"))
		);
	} catch {
		return false;
	}
}

function parseAmount(value: string | undefined): number | undefined {
	if (!value) return undefined;
	const amount = Number(value);
	if (!Number.isInteger(amount) || amount <= 0 || amount > 10_000_000) {
		return undefined;
	}
	return amount;
}

/** Resolve a tier only when it is actually usable in this environment. */
export function resolvePaidTier(
	id: string,
	env: PaymentEnv,
): PaidTier | null {
	const definition = PAID_TIERS.find((tier) => tier.id === id);
	if (!definition) return null;

	const link = env[definition.linkEnv];
	if (link && isStripeUrl(link)) {
		return {
			id: definition.id,
			name: definition.name,
			description: definition.description,
			paymentLink: link,
		};
	}

	// Direct Checkout needs the secret key.
	if (!env.STRIPE_SECRET_KEY) return null;

	const priceId = env[definition.priceEnv];
	if (priceId) {
		return {
			id: definition.id,
			name: definition.name,
			description: definition.description,
			priceId,
		};
	}

	const amount = parseAmount(env[definition.amountEnv]);
	if (amount) {
		return {
			id: definition.id,
			name: definition.name,
			description: definition.description,
			amount,
		};
	}

	return null;
}

export function listPaidTiers(env: PaymentEnv): PaidTier[] {
	return PAID_TIERS.map((tier) => resolvePaidTier(tier.id, env)).filter(
		(tier): tier is PaidTier => tier !== null,
	);
}

export interface CheckoutOptions {
	origin: string;
	secretKey: string;
	fetchImpl?: typeof fetch;
}

/**
 * Create a Stripe-hosted Checkout Session and return its redirect URL.
 * Card details never touch this site.
 */
export async function createCheckoutSession(
	tier: PaidTier,
	options: CheckoutOptions,
): Promise<string> {
	const fetchImpl = options.fetchImpl ?? fetch;
	const body = new URLSearchParams();

	body.set("mode", "payment");
	body.set(
		"success_url",
		`${options.origin}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
	);
	body.set("cancel_url", `${options.origin}/book?cancelled=1`);
	body.set("line_items[0][quantity]", "1");
	body.set("metadata[tier]", tier.id);

	if (tier.priceId) {
		body.set("line_items[0][price]", tier.priceId);
	} else if (tier.amount) {
		body.set("line_items[0][price_data][currency]", "gbp");
		body.set("line_items[0][price_data][unit_amount]", String(tier.amount));
		body.set(
			"line_items[0][price_data][product_data][name]",
			tier.name,
		);
		body.set(
			"line_items[0][price_data][product_data][description]",
			tier.description,
		);
	} else {
		throw new Error("Paid tier has no price configured");
	}

	const response = await fetchImpl(
		"https://api.stripe.com/v1/checkout/sessions",
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${options.secretKey}`,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body,
		},
	);

	const payload = (await response.json().catch(() => null)) as {
		url?: string;
		error?: { message?: string };
	} | null;

	if (!response.ok || !payload?.url) {
		throw new Error(
			`Stripe Checkout session failed (${response.status}): ${
				payload?.error?.message ?? "no URL returned"
			}`,
		);
	}

	return payload.url;
}
