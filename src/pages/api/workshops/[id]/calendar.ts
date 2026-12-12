import type { APIRoute } from "astro";
import { workshopCalendar } from "../../../../lib/workshops/calendar";
import {
	getBooking,
	getWorkshopById,
} from "../../../../lib/workshops/store";
import { workshopDb } from "../../../../lib/workshops/schema";

export const prerender = false;

/** Downloadable calendar file for a confirmed booking. */
export const GET: APIRoute = async ({ params }) => {
	const id = params.id ?? "";
	const db = workshopDb();
	if (!db || !id) return new Response("Not found", { status: 404 });

	const booking = await getBooking(db, id);
	if (!booking || booking.status !== "confirmed") {
		return new Response("Not found", { status: 404 });
	}

	const workshop = await getWorkshopById(db, booking.workshop_id);
	if (!workshop) return new Response("Not found", { status: 404 });

	const calendar = workshopCalendar({ workshop, booking });
	const filename = `${workshop.slug}.ics`;

	return new Response(calendar, {
		headers: {
			"Content-Type": "text/calendar; charset=utf-8",
			"Content-Disposition": `attachment; filename="${filename}"`,
			"Cache-Control": "private, max-age=0, no-store",
		},
	});
};
