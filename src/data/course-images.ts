import type { CourseView, Pathway } from "../lib/types";

/**
 * Pictures for course cards. The seed has no image field yet, so slugs are
 * mapped here and anything without an entry falls back to its pathway. A new
 * CMS course therefore still gets a framed picture rather than an empty slot.
 */

export interface CourseImage {
	src: string;
	alt: string;
	width: number;
	height: number;
}

const BY_SLUG: Record<string, CourseImage> = {
	"first-hour-ai": {
		src: "/images/home/first-steps.avif",
		alt: "A woman in a lime jumpsuit climbing pale blue stairs through bright orange, lime and purple archways, representing a first confident step with AI.",
		width: 2688,
		height: 1512,
	},
	"ai-at-work": {
		src: "/images/home/work-and-time.avif",
		alt: "A woman in a blue and magenta tracksuit holding a blue instant camera against a bright yellow backdrop, standing in for everyday work tools.",
		width: 2688,
		height: 1512,
	},
	"teaching-ai-safety": {
		src: "/images/home/community-workshops.avif",
		alt: "A man in red dungarees sitting on a red stool and holding a pair of yellow translucent goggles against a teal backdrop, suggesting a workshop in progress.",
		width: 1920,
		height: 1080,
	},
	"full-programme": {
		src: "/images/home/building-for-everyone.avif",
		alt: "A heap of glossy multicoloured spheres and clear bubbles on a hot pink background, standing in for the whole programme held in one place.",
		width: 1920,
		height: 1080,
	},
};

const BY_PATHWAY: Record<Pathway, CourseImage> = {
	everyday: BY_SLUG["first-hour-ai"],
	work: BY_SLUG["ai-at-work"],
	community: BY_SLUG["teaching-ai-safety"],
};

export function courseImage(course: CourseView): CourseImage {
	return BY_SLUG[course.slug] ?? BY_PATHWAY[course.pathway];
}
