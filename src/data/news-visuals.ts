import { editorialVisuals, type EditorialVisual } from "./editorial-visuals";
import type { NewsTopic } from "../lib/types";

/**
 * One vibrant, text-free visual per news story. Slugs get a specific picture;
 * anything new falls back to a topic image so a CMS draft still looks composed.
 */
const bySlug: Record<string, EditorialVisual> = {
	"what-ai-labels-mean": editorialVisuals.knowledgeWords,
	"phone-settings-worth-changing": editorialVisuals.knowledgeSafety,
	"why-ai-makes-things-up": editorialVisuals.glossaryConcept,
	"ai-at-work-boundaries": editorialVisuals.courseCheck,
	"policy-plain-english": editorialVisuals.knowledgeBanner,
	"six-scam-messages-this-month": editorialVisuals.scamsSignals,
	"the-kitchen-table-start": editorialVisuals.courseHero,
	"running-a-beginners-session": editorialVisuals.workshopsSession,
	"work-notes-out-of-the-chat": editorialVisuals.courseCommunity,
};

const byTopic: Record<NewsTopic, EditorialVisual> = {
	"safety-scams": editorialVisuals.scamsSignals,
	"everyday-tools": editorialVisuals.knowledgeWords,
	"work-skills": editorialVisuals.courseCheck,
	"policy-society": editorialVisuals.knowledgeBanner,
};

export const newsVisual = (slug: string, topic: NewsTopic): EditorialVisual =>
	bySlug[slug] ?? byTopic[topic];
