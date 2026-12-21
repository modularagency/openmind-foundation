/**
 * Lightweight scroll motion for the public site.
 *
 * Every effect writes transform only (translate3d) or toggles a class whose
 * transition uses opacity and transform, so the main thread stays quiet and
 * reduced-motion visitors get the fully static page immediately.
 */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function parallaxLayer(
	frame: HTMLElement,
	layer: HTMLElement,
	range: number,
	percentOfHeight = false,
) {
	let active = false;
	let ticking = false;

	const update = () => {
		const rect = frame.getBoundingClientRect();
		const viewport = window.innerHeight;
		const progress = Math.min(
			1,
			Math.max(0, (viewport - rect.top) / (viewport + rect.height)),
		);
		const depth = percentOfHeight ? rect.height * range : range;
		const offset = (0.5 - progress) * depth;
		layer.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
	};

	const onScroll = () => {
		if (!active || ticking) return;
		ticking = true;
		window.requestAnimationFrame(() => {
			update();
			ticking = false;
		});
	};

	if (typeof IntersectionObserver !== "undefined") {
		const observer = new IntersectionObserver(
			([entry]) => {
				active = entry?.isIntersecting ?? false;
				if (active) update();
			},
			{ rootMargin: "160px 0px" },
		);
		observer.observe(frame);
	} else {
		active = true;
	}

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
	update();
}

function initMotion() {
	if (reducedMotion.matches) return;

	const rootStyle = getComputedStyle(document.documentElement);
	const parallaxCap =
		Number.parseFloat(
			rootStyle.getPropertyValue("--om-parallax-range-lg"),
		) || 24;
	const heroFrame = document.querySelector<HTMLElement>(".hero__visual");
	const heroLayer = heroFrame?.querySelector<HTMLElement>(
		"[data-hero-parallax]",
	);
	if (heroFrame && heroLayer) {
		parallaxLayer(heroFrame, heroLayer, parallaxCap);
	}

	// Scrub story images drift gently inside their rounded frames.
	document
		.querySelectorAll<HTMLElement>("[data-scrub-story]")
		.forEach((story) => {
			const image = story.querySelector<HTMLElement>("[data-scrub-image]");
			if (!image) return;
			parallaxLayer(story, image, 0.04, true);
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
