/**
 * Editorial visual library. All assets are generated with no baked-in text or
 * logos, on saturated colour backdrops that sit cleanly on the charcoal canvas.
 * Prompts and page slots are documented in docs/VISUAL-ASSETS.md.
 */

export interface EditorialVisual {
	src: string;
	alt: string;
	width: number;
	height: number;
	/** Optional responsive AVIF srcset for right-sized card art. */
	srcSet?: string;
}

const asset = (
	src: string,
	alt: string,
	width: number,
	height: number,
): EditorialVisual => ({
	src: `/images/editorial/${src}`,
	alt,
	width,
	height,
});

export const editorialVisuals = {
	courseHero: asset(
		"course-hero.avif",
		"A smiling woman in a pink shirt working at a laptop against a bright orange backdrop.",
		1024,
		768,
	),
	coursePrompt: asset(
		"course-prompt.avif",
		"A smiling young man in an orange shirt holding two phones against a magenta backdrop.",
		1024,
		768,
	),
	courseCheck: asset(
		"course-check.avif",
		"An older woman in a red cardigan studying a phone against a marigold yellow backdrop.",
		1024,
		768,
	),
	courseCommunity: asset(
		"course-community.avif",
		"A small group of adults around a table with notebooks and tablets against a crimson backdrop.",
		1344,
		768,
	),
	workshopsSession: asset(
		"workshops-session.avif",
		"Five adults laughing together around a table with notebooks against an orange backdrop.",
		1344,
		768,
	),
	knowledgeWords: asset(
		"knowledge-words.avif",
		"A dark silhouette surrounded by glossy magenta, orange and cream speech bubbles on a coral backdrop.",
		1024,
		768,
	),
	knowledgePartners: asset(
		"knowledge-partners.avif",
		"Three people with lanyards talking around a table with mugs against a berry backdrop.",
		1344,
		768,
	),
	knowledgeSafety: asset(
		"knowledge-safety.avif",
		"A hand holding a phone with a glossy cream shield rising from it on an orange backdrop.",
		1024,
		768,
	),
	knowledgeBanner: asset(
		"knowledge-banner.avif",
		"Glossy magenta and amber signal waves crossing translucent panels on a dark background.",
		1536,
		640,
	),
	scamsSignals: asset(
		"scams-signals.avif",
		"Glossy speech bubbles caught on chrome hooks against a deep crimson background.",
		1024,
		768,
	),
	educatorsGroup: asset(
		"educators-group.avif",
		"A facilitator speaking to a seated group around a table of orange flowers against a red backdrop.",
		1344,
		768,
	),
	pathwaysSteps: asset(
		"pathways-steps.avif",
		"Glossy magenta stairs beneath a marigold arch with floating coral and cream shapes on a berry backdrop.",
		1024,
		768,
	),
	glossaryConcept: asset(
		"glossary-concept.avif",
		"Glossy orange nodes and clear glass cubes connected around a central plum sphere on a berry background.",
		1024,
		768,
	),
} as const;
