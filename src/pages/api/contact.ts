import type { APIRoute } from "astro";
import {
	educatorById,
	locationById,
	recordEnquiry,
} from "../../lib/contact/store";
import { contactDb } from "../../lib/contact/schema";
import { publicOrigin } from "../../lib/site";

export const prerender = false;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = new Set([
	"general",
	"host",
	"press",
	"support",
]);

/** Stores a contact enquiry, resolving the educator or hub on the server. */
export const POST: APIRoute = async ({ request }) => {
	const origin = publicOrigin(
		new URL(request.url).origin,
		import.meta.env.DEV,
	);
	const back = (query: string) =>
		Response.redirect(`${origin}/contact?${query}#enquiries`, 303);

	let form: FormData | null = null;
	try {
		form = await request.formData();
	} catch {
		form = null;
	}

	const name = String(form?.get("name") ?? "").trim().slice(0, 120);
	const email = String(form?.get("email") ?? "").trim().toLowerCase();
	const topic = String(form?.get("topic") ?? "general").trim();
	const subject = String(form?.get("subject") ?? "team").trim();
	const message = String(form?.get("message") ?? "").trim().slice(0, 4000);

	if (!name || name.length < 2 || !EMAIL.test(email) || message.length < 4) {
		return back("error=missing");
	}
	if (!TOPICS.has(topic)) return back("error=topic");

	const db = contactDb();
	if (!db) return back("error=unavailable");

	let subjectType: "team" | "educator" | "location" = "team";
	let subjectId: string | null = null;
	let subjectLabel: string | null = null;

	const [kind, id] = subject.split(":");
	if (kind === "educator" && id) {
		const educator = await educatorById(db, id);
		if (educator) {
			subjectType = "educator";
			subjectId = educator.id;
			subjectLabel = educator.name;
		}
	} else if (kind === "location" && id) {
		const location = await locationById(db, id);
		if (location) {
			subjectType = "location";
			subjectId = location.id;
			subjectLabel = `${location.city} (${location.region_group})`;
		}
	}

	try {
		await recordEnquiry(db, {
			name,
			email,
			topic,
			subjectType,
			subjectId,
			subjectLabel,
			message,
		});
		return back("sent=1");
	} catch (error) {
		console.error("[contact] enquiry failed", error);
		return back("error=store");
	}
};
