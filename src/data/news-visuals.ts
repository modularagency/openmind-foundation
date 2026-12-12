import type { EditorialVisual } from "./editorial-visuals";
import { studioVisuals } from "./studio-visuals";
import type { NewsTopic } from "../lib/types";

/**
 * One vibrant, text-free visual per news story. Slugs get a specific picture;
 * anything new falls back to a topic image so a CMS draft still looks composed.
 */
const bySlug: Record<string, EditorialVisual> = {
	"what-ai-labels-mean": studioVisuals.studio03,
	"phone-settings-worth-changing": studioVisuals.studio16,
	"why-ai-makes-things-up": studioVisuals.studio09,
	"ai-at-work-boundaries": studioVisuals.studio15,
	"policy-plain-english": studioVisuals.studio07,
	"six-scam-messages-this-month": studioVisuals.studio14,
	"the-kitchen-table-start": studioVisuals.studio18,
	"running-a-beginners-session": studioVisuals.studio05,
	"work-notes-out-of-the-chat": studioVisuals.studio20,
};

const byTopic: Record<NewsTopic, EditorialVisual> = {
	"safety-scams": studioVisuals.studio14,
	"everyday-tools": studioVisuals.studio06,
	"work-skills": studioVisuals.studio18,
	"policy-society": studioVisuals.studio07,
};

export const newsVisual = (slug: string, topic: NewsTopic): EditorialVisual =>
	bySlug[slug] ?? byTopic[topic];
