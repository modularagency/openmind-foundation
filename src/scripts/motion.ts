/**
 * Lightweight compositor-only scroll motion for the public site.
 *
 * Geometry is measured once on load and on resize; scroll frames only read
 * scrollY and write transforms/classes, batched through the shared frame
 * scheduler. Reduced-motion visitors get the fully static page immediately.
 */

import { registerFrameTask, scheduleFrame } from "./frame";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function parallaxTask(
	frame: HTMLElement,
	layer: HTMLElement,
	range: number,
	percentOfHeight = false,
) {
	let frameTop = 0;
	let frameHeight = 0;
	let viewportHeight = 0;
	let dirty = true;
	let pending = false;
	let nextTransform = "";
	let lastTransform = "";

	const task = {
		read() {
			if (dirty) {
				const rect = frame.getBoundingClientRect();
				frameTop = rect.top + window.scrollY;
				frameHeight = rect.height;
				viewportHeight = window.innerHeight;
				dirty = false;
			}
			const scroll = window.scrollY;
			const top = frameTop - scroll;
			const progress = Math.min(
				1,
				Math.max(0, (viewportHeight - top) / (viewportHeight + frameHeight)),
			);
			const depth = percentOfHeight ? frameHeight * range : range;
			const offset = (0.5 - progress) * depth;
			nextTransform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
			pending = true;
		},
		write() {
			if (!pending) return;
			pending = false;
			if (nextTransform === lastTransform) return;
			lastTransform = nextTransform;
			layer.style.transform = nextTransform;
		},
	};

	registerFrameTask(task);

	if (typeof ResizeObserver !== "undefined") {
		const observer = new ResizeObserver(() => {
			dirty = true;
			scheduleFrame();
		});
		observer.observe(frame);
	}
}

function initMotion() {
	if (reducedMotion.matches) return;

	const rootStyle = getComputedStyle(document.documentElement);
	const parallaxCap =
		Number.parseFloat(
			rootStyle.getPropertyValue("--om-parallax-range-lg"),
		) || 24;
	const parallaxBase =
		Number.parseFloat(rootStyle.getPropertyValue("--om-parallax-range")) || 16;

	const heroFrame = document.querySelector<HTMLElement>(".hero__visual");
	const heroLayer = heroFrame?.querySelector<HTMLElement>(
		"[data-hero-parallax]",
	);
	if (heroFrame && heroLayer) {
		parallaxTask(heroFrame, heroLayer, parallaxCap);
	}

	// The door cutout sits lower in the page and uses the default 2u travel.
	const door = document.querySelector<HTMLElement>("[data-door]");
	const doorCutout = door?.querySelector<HTMLElement>("[data-door-cutout]");
	if (door && doorCutout) {
		parallaxTask(door, doorCutout, parallaxBase);
	}

	// Scrub story images drift gently inside their rounded frames.
	document
		.querySelectorAll<HTMLElement>("[data-scrub-story]")
		.forEach((story) => {
			const cutout = story.querySelector<HTMLElement>("[data-cutout-image]");
			if (cutout) {
				parallaxTask(story, cutout, parallaxCap);
				return;
			}
			const image = story.querySelector<HTMLElement>("[data-scrub-image]");
			if (!image) return;
			parallaxTask(story, image, 0.04, true);
		});

	const revealTargets = document.querySelectorAll<HTMLElement>(
		[
			".section-heading",
			".spotlight__panel",
			".feature-card",
			".scam",
			".course__section",
			".post",
			".feature-post",
			".post-row",
			".discover",
		].join(", "),
	);

	if (
		revealTargets.length > 0 &&
		typeof IntersectionObserver !== "undefined"
	) {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					entry.target.classList.add("is-revealed");
					observer.unobserve(entry.target);
				}
			},
			{ threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
		);
		revealTargets.forEach((target) => {
			target.classList.add("motion-reveal");
			observer.observe(target);
		});
	}
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initMotion, { once: true });
} else {
	initMotion();
}
