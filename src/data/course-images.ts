import type { CourseView, Pathway } from "../lib/types";
import { studioVisuals } from "./studio-visuals";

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
	srcSet?: string;
}

const BY_SLUG: Record<string, CourseImage> = {
	"first-hour-ai": studioVisuals.studio06,
	"ai-at-work": studioVisuals.studio04,
	"teaching-ai-safety": studioVisuals.studio19,
	"full-programme": studioVisuals.studio02,
	"spotting-ai-scams-deepfakes": studioVisuals.studio08,
	"ai-everyday-planning-lists": studioVisuals.studio11,
	"privacy-never-paste": studioVisuals.studio10,
	"helping-parents-older-relatives": studioVisuals.studio17,
	"writing-better-prompts": studioVisuals.studio12,
};

const BY_PATHWAY: Record<Pathway, CourseImage> = {
	everyday: BY_SLUG["first-hour-ai"],
	work: BY_SLUG["ai-at-work"],
	community: BY_SLUG["teaching-ai-safety"],
};

export function courseImage(course: CourseView): CourseImage {
	return BY_SLUG[course.slug] ?? BY_PATHWAY[course.pathway];
}
