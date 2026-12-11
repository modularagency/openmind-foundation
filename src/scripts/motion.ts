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
	const heroImage = heroFrame?.querySelector<HTMLElement>(".hero__image");

	if (heroFrame && heroImage) {
		ScrollTrigger.create({
			trigger: heroFrame,
			start: "top bottom",
			end: "bottom top",
			scrub: 0.6,
			onUpdate: (self) => {
				// Half-speed parallax, kept inside the image's oversize so the
				// frame never shows a gap and the jump figure stays framed.
				const shift = (0.5 - self.progress) * heroFrame.offsetHeight * 0.16;
				gsap.set(heroImage, { y: shift });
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
