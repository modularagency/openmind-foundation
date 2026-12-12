import type { CourseView, Pathway } from "../lib/types";
import { editorialVisuals } from "./editorial-visuals";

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
	"first-hour-ai": editorialVisuals.courseHero,
	"ai-at-work": editorialVisuals.coursePrompt,
	"teaching-ai-safety": editorialVisuals.educatorsGroup,
	"full-programme": editorialVisuals.courseCommunity,
};

const BY_PATHWAY: Record<Pathway, CourseImage> = {
	everyday: BY_SLUG["first-hour-ai"],
	work: BY_SLUG["ai-at-work"],
	community: BY_SLUG["teaching-ai-safety"],
};

export function courseImage(course: CourseView): CourseImage {
	return BY_SLUG[course.slug] ?? BY_PATHWAY[course.pathway];
}
