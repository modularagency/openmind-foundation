import type { CourseRow } from "./types";

export interface CourseCheckoutOptions {
	course: CourseRow;
	origin: string;
	secretKey: string;
	email?: string | null;
	fetchImpl?: typeof fetch;
}

/**
 * Build a Stripe Checkout Session from the course record. The price, currency
 * and name all come from D1, so a tampered form cannot change what is charged.
 */
export async function createCourseCheckoutSession({
	course,
	origin,
	secretKey,
	email,
	fetchImpl = fetch,
}: CourseCheckoutOptions): Promise<string> {
	const body = new URLSearchParams();

	body.set("mode", "payment");
	body.set(
		"success_url",
		`${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
	);
	body.set(
		"cancel_url",
		`${origin}/checkout/cancelled?course=${encodeURIComponent(course.slug)}`,
	);
	body.set("client_reference_id", course.id);
	body.set("line_items[0][quantity]", "1");
	body.set("line_items[0][price_data][currency]", course.currency);
	body.set(
		"line_items[0][price_data][unit_amount]",
		String(course.price_gbp),
	);
	body.set(
		"line_items[0][price_data][product_data][name]",
		course.title,
	);
	if (course.subtitle) {
		body.set(
			"line_items[0][price_data][product_data][description]",
			course.subtitle,
		);
	}

	body.set("metadata[course_id]", course.id);
	body.set("metadata[course_slug]", course.slug);

	if (email) {
		body.set("customer_email", email);
		body.set("metadata[email]", email);
	}

	const response = await fetchImpl(
		"https://api.stripe.com/v1/checkout/sessions",
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${secretKey}`,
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

export interface RetrievedSession {
	id: string;
	payment_intent?: string | null;
	amount_total?: number | null;
	currency?: string | null;
	customer_email?: string | null;
	customer_details?: { email?: string | null } | null;
	payment_status?: string | null;
	status?: string | null;
	metadata?: Record<string, string> | null;
}

/** Verify a success-page claim without trusting the query string alone. */
export async function retrieveCheckoutSession(
	sessionId: string,
	secretKey: string,
	fetchImpl: typeof fetch = fetch,
): Promise<RetrievedSession | null> {
	const response = await fetchImpl(
		`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
		{
			headers: { Authorization: `Bearer ${secretKey}` },
		},
	);

	if (!response.ok) return null;
	return (await response.json().catch(() => null)) as RetrievedSession | null;
}
