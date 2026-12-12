import type { WorkshopBookingRow, WorkshopRow } from "./types";
import { formatSession } from "./types";

export interface WorkshopCheckoutOptions {
	workshop: WorkshopRow;
	booking: WorkshopBookingRow;
	/** Total charged in pence. */
	amount: number;
	origin: string;
	secretKey: string;
	fetchImpl?: typeof fetch;
}

export interface WorkshopCheckoutSession {
	url: string;
	sessionId: string | null;
}

/**
 * Checkout for a held seat. The amount is computed by the server from the
 * workshop pricing mode, and the booking id travels in metadata so the webhook
 * knows exactly which hold to confirm.
 */
export async function createWorkshopCheckoutSession({
	workshop,
	booking,
	amount,
	origin,
	secretKey,
	fetchImpl = fetch,
}: WorkshopCheckoutOptions): Promise<WorkshopCheckoutSession> {
	const body = new URLSearchParams();

	body.set("mode", "payment");
	body.set(
		"success_url",
		`${origin}/workshops/confirmed/${booking.id}`,
	);
	body.set(
		"cancel_url",
		`${origin}/workshops/${workshop.slug}?cancelled=1`,
	);
	body.set("customer_email", booking.attendee_email);
	body.set("line_items[0][quantity]", "1");
	body.set("line_items[0][price_data][currency]", "gbp");
	body.set("line_items[0][price_data][unit_amount]", String(amount));
	body.set(
		"line_items[0][price_data][product_data][name]",
		`${workshop.title} (${booking.seats_booked} ${
			booking.seats_booked === 1 ? "seat" : "seats"
		})`,
	);
	body.set(
		"line_items[0][price_data][product_data][description]",
		`${formatSession(workshop.starts_at, workshop.ends_at)}${
			workshop.venue_name ? `, ${workshop.venue_name}` : ""
		}`,
	);

	body.set("metadata[booking_id]", booking.id);
	body.set("metadata[workshop_id]", workshop.id);
	body.set("metadata[workshop_slug]", workshop.slug);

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
		id?: string;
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

	return { url: payload.url, sessionId: payload.id ?? null };
}
