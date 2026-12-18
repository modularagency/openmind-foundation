import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let triggers: ScrollTrigger[] = [];

const killTriggers = () => {
	for (const trigger of triggers) trigger.kill();
	triggers = [];
};

function initMotion() {
	// Reduced motion: leave every element in its static, visible state.
	if (reducedMotion.matches) return;

	gsap.registerPlugin(ScrollTrigger);
	ScrollTrigger.config({ ignoreMobileResize: true });

	const hero = document.querySelector<HTMLElement>(".hero__shell");

	if (hero) {
		const copy = hero.querySelectorAll<HTMLElement>(".hero__copy > *");
		gsap.from(copy, {
			y: 20,
			autoAlpha: 0,
			duration: 0.7,
			stagger: 0.08,
			ease: "power2.out",
			clearProps: "opacity,visibility,transform",
		});

	}

	const heroFrame = document.querySelector<HTMLElement>(".hero__visual");
	const heroLayer = heroFrame?.querySelector<HTMLElement>("[data-hero-parallax]");

	if (heroFrame && heroLayer) {
		const parallaxCap =
			Number.parseFloat(
				getComputedStyle(document.documentElement).getPropertyValue(
					"--om-parallax-range-lg",
				),
			) || 24;
		ScrollTrigger.create({
			trigger: heroFrame,
			start: "top bottom",
			end: "bottom top",
			scrub: 0.6,
			onUpdate: (self) => {
				// Bounded to the shared --u parallax cap.
				const shift = (0.5 - self.progress) * parallaxCap;
				gsap.set(heroLayer, { y: shift });
			},
		});
	}

	const blogHero = document.querySelector<HTMLElement>(".blog-hero__copy");
	if (blogHero) {
		gsap.from(blogHero.querySelectorAll<HTMLElement>(":scope > *"), {
			y: 20,
			autoAlpha: 0,
			duration: 0.7,
			stagger: 0.08,
			ease: "power2.out",
			clearProps: "opacity,visibility,transform",
		});
	}

	// One signature motion per editorial track: the rail eases in once.
	gsap.utils.toArray<HTMLElement>("[data-editorial-track]").forEach((track) => {
		const rail = track.querySelector<HTMLElement>("[data-track-rail]");
		if (!rail) return;
		gsap.from(rail, {
			x: 24,
			autoAlpha: 0,
			duration: 0.6,
			ease: "power2.out",
			scrollTrigger: { trigger: track, start: "top 90%", once: true },
			clearProps: "transform,opacity,visibility",
		});
	});

	// Scrub story: a slow vertical drift inside the rounded media frame.
	gsap.utils.toArray<HTMLElement>("[data-scrub-story]").forEach((story) => {
		const image = story.querySelector<HTMLElement>("[data-scrub-image]");
		if (!image) return;
		gsap.fromTo(
			image,
			{ yPercent: -4 },
			{
				yPercent: 4,
				ease: "none",
				scrollTrigger: {
					trigger: story,
					start: "top bottom",
					end: "bottom top",
					scrub: 0.6,
				},
			},
		);
	});

	const revealTargets = gsap.utils.toArray<HTMLElement>(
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

	if (revealTargets.length > 0) {
		ScrollTrigger.batch(revealTargets, {
			start: "top 90%",
			once: true,
			onEnter: (batch) => {
				gsap.fromTo(
					batch,
					{ y: 24, autoAlpha: 0 },
					{
						y: 0,
						autoAlpha: 1,
						duration: 0.65,
						stagger: 0.06,
						ease: "power2.out",
						overwrite: true,
						clearProps: "opacity,visibility,transform",
					},
				);
			},
		});
	}

	triggers = ScrollTrigger.getAll();
	window.addEventListener("pagehide", killTriggers, { once: true });
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initMotion, { once: true });
} else {
	initMotion();
}
