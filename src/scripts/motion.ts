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

		const panel = hero.querySelector<HTMLElement>(".hero__panel");
		if (panel) {
			gsap.from(panel, {
				y: 28,
				autoAlpha: 0,
				duration: 0.8,
				delay: 0.15,
				ease: "power2.out",
				clearProps: "opacity,visibility,transform",
			});

			gsap.to(panel, {
				y: -20,
				ease: "none",
				scrollTrigger: {
					trigger: hero,
					start: "top top",
					end: "bottom top",
					scrub: 0.6,
				},
			});
		}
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

	const revealTargets = gsap.utils.toArray<HTMLElement>(
		[
			".section-heading",
			".spotlight__panel",
			".feature-card",
			".card",
			".scam",
			".closing__inner",
			".course__section",
			".lesson",
			".post",
			".feature-post",
			".post-row",
			".discover",
			".building-band",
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
