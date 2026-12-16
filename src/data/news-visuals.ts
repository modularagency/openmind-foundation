import type { EditorialVisual } from "./editorial-visuals";
import { studioVisuals } from "./studio-visuals";
import type { NewsTopic, NewsView } from "../lib/types";

/**
 * One vibrant, text-free visual per news story. Slugs get a specific picture;
 * anything new falls back to a topic image so a CMS draft still looks composed.
 */
const marylandHero: EditorialVisual = {
	src: "/media/news/maryland-cyber-emergency-hero.jpg",
	alt: "A cybersecurity analyst at a laptop as glowing red network lines burst from the screen against a dark crimson backdrop.",
	width: 1600,
	height: 1000,
};

const makeGameHero: EditorialVisual = {
	src: "/images/guides/make-a-game-with-ai/featured.webp",
	alt: "A smiling woman in a vivid violet blazer holding a game controller at a desk, with a monitor showing a colourful floating-island game landscape, against a saturated magenta and violet studio backdrop.",
	width: 1600,
	height: 1000,
};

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
	"maryland-ai-state-of-emergency": marylandHero,
	"make-a-game-with-ai": makeGameHero,
};

const byTopic: Record<NewsTopic, EditorialVisual> = {
	"safety-scams": studioVisuals.studio14,
	"everyday-tools": studioVisuals.studio06,
	"work-skills": studioVisuals.studio18,
	"policy-society": studioVisuals.studio07,
	guide: makeGameHero,
};

export const newsVisual = (slug: string, topic: NewsTopic): EditorialVisual =>
	bySlug[slug] ?? byTopic[topic];

/**
 * Articles that show a hero image at the top of the article page. Only
 * listed slugs get one, so other articles keep their text-led layout.
 */
const articleHeroes: Record<string, EditorialVisual> = {
	"maryland-ai-state-of-emergency": marylandHero,
};

export const articleHeroVisual = (
	slug: string,
): EditorialVisual | undefined => articleHeroes[slug];

/**
 * The visual for a news card/feed row: the post's own CMS featured_image
 * when it has one, otherwise the slug/topic library fallback above.
 */
export const resolveNewsVisual = (post: NewsView): EditorialVisual => {
	if (!post.image) return newsVisual(post.slug, post.topic);
	return {
		src: post.image.src,
		alt: post.image.alt || post.title,
		width: post.image.width ?? 1600,
		height: post.image.height ?? 1000,
	};
};

/**
 * The hero shown at the top of an article page: a CMS featured_image always
 * qualifies; older posts without one keep the gated articleHeroes list.
 */
export const articleHeroFor = (
	post: NewsView,
): EditorialVisual | undefined =>
	post.image ? resolveNewsVisual(post) : articleHeroes[post.slug];
