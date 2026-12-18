/** Shared eased scrolling for every horizontal rail. */

const reduceMotion = window.matchMedia(
	"(prefers-reduced-motion: reduce)",
).matches;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function slideTo(rail: HTMLElement, target: number) {
	const max = rail.scrollWidth - rail.clientWidth;
	const destination = Math.max(0, Math.min(max, target));

	if (reduceMotion) {
		rail.scrollLeft = destination;
		return;
	}

	const start = rail.scrollLeft;
	const distance = destination - start;
	const duration = 520;
	const started = performance.now();
	const previousSnap = rail.style.scrollSnapType;

	// Snap points would jump the rail to the end; pause them while easing.
	rail.style.scrollSnapType = "none";

	const tick = (now: number) => {
		const progress = Math.min(1, (now - started) / duration);
		rail.scrollLeft = start + distance * easeOutCubic(progress);
		if (progress < 1) {
			requestAnimationFrame(tick);
		} else {
			rail.style.scrollSnapType = previousSnap;
		}
	};

	requestAnimationFrame(tick);
}

function initRail(rail: HTMLElement) {
	const group = rail.closest<HTMLElement>("[data-rail-group]");
	const prev = group?.querySelector<HTMLButtonElement>("[data-rail-prev]");
	const next = group?.querySelector<HTMLButtonElement>("[data-rail-next]");

	const step = () => {
		const first = rail.firstElementChild as HTMLElement | null;
		if (!first) return rail.clientWidth * 0.8;
		const styles = getComputedStyle(rail);
		const gap = Number.parseFloat(styles.columnGap || "0") || 0;
		return first.offsetWidth + gap;
	};

	const sync = () => {
		const atStart = rail.scrollLeft <= 4;
		const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
		if (prev) prev.disabled = atStart;
		if (next) next.disabled = atEnd;
		rail.dataset.railStart = String(atStart);
		rail.dataset.railEnd = String(atEnd);
	};

	prev?.addEventListener("click", () =>
		slideTo(rail, rail.scrollLeft - step()),
	);
	next?.addEventListener("click", () =>
		slideTo(rail, rail.scrollLeft + step()),
	);
	rail.addEventListener("scroll", sync, { passive: true });
	window.addEventListener("resize", sync);
	sync();
}

document
	.querySelectorAll<HTMLElement>("[data-rail]")
	.forEach((rail) => initRail(rail));
