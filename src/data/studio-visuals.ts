import type { EditorialVisual } from "./editorial-visuals";

/**
 * Draw Things studio library, generated for OpenMind™ Foundation with Qwen
 * Image 2.1 Turbo at 8 steps and CFG 1. Portraits and sculptural abstracts
 * alternate cool and warm backdrops so adjacent cards stay varied.
 */

const asset = (
	src: string,
	alt: string,
): EditorialVisual => ({
	src: `/images/studio/${src}`,
	alt,
	width: 1024,
	height: 768,
});

const responsive = (src: string, alt: string): EditorialVisual => {
	const base = `/images/studio/${src.replace(".avif", "")}`;
	return {
		...asset(src, alt),
		srcSet: [360, 540, 720, 1080]
			.map((width) => `${base}-${width}.avif ${width}w`)
			.join(", "),
	};
};

export const studioVisuals = {
	studio01: asset(
		"studio-01.avif",
		"A confident woman with curly hair in a lime-green blazer against a deep violet studio wall.",
	),
	studio02: asset(
		"studio-02.avif",
		"A silver-haired woman in a tangerine suit against an electric blue studio wall.",
	),
	studio03: asset(
		"studio-03.avif",
		"A woman in a vivid magenta top against a cyan-teal studio wall.",
	),
	studio04: asset(
		"studio-04.avif",
		"A woman with short natural hair in a cobalt blue blazer against a lime-green wall.",
	),
	studio05: responsive(
		"studio-05.avif",
		"A silver-haired woman in a deep purple blouse against a warm amber studio wall.",
	),
	studio06: responsive(
		"studio-06.avif",
		"A woman with long dark hair in a sunlit-yellow jacket against a coral studio wall.",
	),
	studio07: asset(
		"studio-07.avif",
		"A woman with wavy hair in a deep crimson blazer against a sunlit-yellow wall.",
	),
	studio08: asset(
		"studio-08.avif",
		"A young woman with braided hair in a cobalt blue blazer against a deep violet wall.",
	),
	studio09: asset(
		"studio-09.avif",
		"A woman with a silver-streaked bob in a lime-green blouse against a cobalt blue wall.",
	),
	studio10: asset(
		"studio-10.avif",
		"A woman with dark curly hair in a coral jacket against a cyan-teal wall.",
	),
	studio11: asset(
		"studio-11.avif",
		"A woman with short silver hair in a sunlit-yellow blazer against a deep purple wall.",
	),
	studio12: asset(
		"studio-12.avif",
		"A young woman with a blonde ponytail in a magenta top against a lime-green wall.",
	),
	studio13: asset(
		"studio-13.avif",
		"A woman with long dark hair in a crimson blazer against an electric blue wall.",
	),
	studio14: asset(
		"studio-14.avif",
		"A woman with natural curly hair in a cobalt blue jacket against a warm amber wall.",
	),
	studio15: asset(
		"studio-15.avif",
		"A woman with a sleek dark bob in a deep purple blouse against a coral wall.",
	),
	studio16: asset(
		"studio-16.avif",
		"A young woman with long wavy hair in a lime-green jacket against a cyan-teal wall.",
	),
	studio17: asset(
		"studio-17.avif",
		"A woman with auburn hair in a tangerine blazer against a deep violet wall.",
	),
	studio18: asset(
		"studio-18.avif",
		"A woman with a short natural afro in an electric blue blazer against a sunlit-yellow wall.",
	),
	studio19: responsive(
		"studio-19.avif",
		"A woman with silver hair in a sunlit-yellow blouse against a cyan-teal wall.",
	),
	studio20: asset(
		"studio-20.avif",
		"A young woman with long dark hair in a coral top against a cobalt blue wall.",
	),
	studio21: asset(
		"studio-21.avif",
		"Glossy lime-green spheres and a chrome arch on a deep violet backdrop.",
	),
	studio22: asset(
		"studio-22.avif",
		"Tangerine and cream layered arches with a chrome sphere on an electric blue backdrop.",
	),
	studio23: responsive(
		"studio-23.avif",
		"Magenta and chrome floating rings on a cyan-teal backdrop.",
	),
	studio24: asset(
		"studio-24.avif",
		"Cobalt blue and cream geometric blocks with a glossy sphere on a lime-green backdrop.",
	),
	studio25: asset(
		"studio-25.avif",
		"Deep purple and coral flowing ribbons with cream spheres on a warm amber backdrop.",
	),
	studio26: asset(
		"studio-26.avif",
		"Sunlit-yellow spheres and a cream arch with coral forms on a coral backdrop.",
	),
	studio27: asset(
		"studio-27.avif",
		"Cobalt blue and magenta arches with floating cream spheres on a sunlit-yellow backdrop.",
	),
	studio28: asset(
		"studio-28.avif",
		"Teal and cream liquid ribbons with a glass sphere on a deep purple backdrop.",
	),
	studio29: asset(
		"studio-29.avif",
		"Lime-green spheres and a chrome ring with a cream block on a cobalt blue backdrop.",
	),
	studio30: asset(
		"studio-30.avif",
		"Tangerine and cream folded forms with a glass arch on a cyan-teal backdrop.",
	),
	studio31: responsive(
		"studio-31.avif",
		"A woman with short natural hair in a cobalt blue blazer against a lime-green wall.",
	),
	studio32: responsive(
		"studio-32.avif",
		"A woman with a sleek dark bob in a magenta blazer holding a notebook against a cyan-teal wall.",
	),
	studio33: responsive(
		"studio-33.avif",
		"Cobalt blue and cream stacked arches with floating spheres on a coral backdrop.",
	),
	studio34: asset(
		"studio-34.avif",
		"A silver-haired woman in a deep purple cardigan inspecting a smartphone against a warm amber wall.",
	),
} as const;
