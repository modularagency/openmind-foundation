export type PricingMode = "fixed" | "pwyc" | "free";
export type BookingStatus =
	| "held"
	| "confirmed"
	| "cancelled"
	| "expired"
	| "refunded";

export interface WorkshopRow {
	id: string;
	slug: string;
	title: string;
	summary: string | null;
	description: string | null;
	venue_name: string | null;
	venue_address: string | null;
	city: string | null;
	starts_at: string;
	ends_at: string;
	capacity: number;
	pricing_mode: PricingMode;
	price_gbp: number;
	min_contribution_gbp: number | null;
	suggested_contribution_gbp: number | null;
	is_published: number;
	created_at: string;
}

export interface WorkshopBookingRow {
	id: string;
	workshop_id: string;
	attendee_name: string;
	attendee_email: string;
	seats_booked: number;
	pricing_mode: PricingMode;
	amount_paid_gbp: number;
	status: BookingStatus;
	hold_expires_at: string | null;
	stripe_session_id: string | null;
	stripe_payment_intent_id: string | null;
	accessibility_notes: string | null;
	checked_in: number;
	created_at: string;
}

export const PRICING_MODE_LABELS: Record<PricingMode, string> = {
	fixed: "Fixed ticket",
	pwyc: "Pay what you can",
	free: "Free",
};

export function formatMoney(pence: number): string {
	return new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: "GBP",
		maximumFractionDigits: pence % 100 === 0 ? 0 : 2,
		minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
	}).format(pence / 100);
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/London",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
	timeZone: "Europe/London",
});

/** "Saturday 20 February 2027, 10:00 to 16:00" in London time. */
export function formatSession(startsAt: string, endsAt: string): string {
	const start = new Date(startsAt);
	const end = new Date(endsAt);
	return `${dateFormatter.format(start)}, ${timeFormatter.format(start)} to ${timeFormatter.format(end)}`;
}

export function formatSessionDate(startsAt: string): string {
	return dateFormatter.format(new Date(startsAt));
}

export function formatSessionTime(startsAt: string, endsAt: string): string {
	const start = new Date(startsAt);
	const end = new Date(endsAt);
	return `${timeFormatter.format(start)} to ${timeFormatter.format(end)}`;
}

/** "Fixed ticket £65", "Pay what you can from £5", "Free". */
export function pricingSummary(workshop: WorkshopRow): string {
	if (workshop.pricing_mode === "free") return "Free";
	if (workshop.pricing_mode === "pwyc") {
		return `Pay what you can, from ${formatMoney(workshop.min_contribution_gbp ?? 0)}`;
	}
	return `${formatMoney(workshop.price_gbp)} per seat`;
}
