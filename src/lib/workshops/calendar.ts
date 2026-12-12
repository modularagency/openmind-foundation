import type { WorkshopBookingRow, WorkshopRow } from "./types";

function utcStamp(value: string | Date): string {
	const date = value instanceof Date ? value : new Date(value);
	return date
		.toISOString()
		.replace(/[-:]/g, "")
		.replace(/\.\d{3}/, "");
}

function escapeText(value: string): string {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,")
		.replace(/\n/g, "\\n");
}

/** Fold long content lines to the 75-octet limit in RFC 5545. */
function fold(line: string): string {
	const chunks: string[] = [];
	let rest = line;
	while (rest.length > 73) {
		chunks.push(rest.slice(0, 73));
		rest = ` ${rest.slice(73)}`;
	}
	chunks.push(rest);
	return chunks.join("\r\n");
}

export function workshopCalendar({
	workshop,
	booking,
	now = new Date(),
}: {
	workshop: WorkshopRow;
	booking: WorkshopBookingRow;
	now?: Date;
}): string {
	const location = [workshop.venue_name, workshop.venue_address, workshop.city]
		.filter(Boolean)
		.join(", ");

	const description = [
		`${workshop.title} with Open Mind Foundation.`,
		`${booking.seats_booked} ${booking.seats_booked === 1 ? "seat" : "seats"} booked for ${booking.attendee_name}.`,
		booking.accessibility_notes
			? `Access notes: ${booking.accessibility_notes}`
			: null,
		workshop.summary,
	]
		.filter(Boolean)
		.join("\n");

	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Open Mind Foundation//Workshops//EN",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		"BEGIN:VEVENT",
		`UID:${booking.id}@openmind.foundation`,
		`DTSTAMP:${utcStamp(now)}`,
		`DTSTART:${utcStamp(workshop.starts_at)}`,
		`DTEND:${utcStamp(workshop.ends_at)}`,
		`SUMMARY:${escapeText(workshop.title)}`,
		`LOCATION:${escapeText(location)}`,
		`DESCRIPTION:${escapeText(description)}`,
		"STATUS:CONFIRMED",
		"END:VEVENT",
		"END:VCALENDAR",
	];

	return `${lines.map(fold).join("\r\n")}\r\n`;
}
