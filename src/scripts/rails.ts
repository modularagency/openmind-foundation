/** Shared eased scrolling for every horizontal rail. */

import { registerFrameTask, scheduleFrame } from "./frame";

const reduceMotion = window.matchMedia(
	"(prefers-reduced-motion: reduce)",
).matches;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type RailState = {
	rail: HTMLElement;
	prev: HTMLButtonElement | null;
	next: HTMLButtonElement | null;
	clientWidth: number;
	scrollWidth: number;
	scrollLeft: number;
	step: number;
	lastStart: boolean | undefined;
	lastEnd: boolean | undefined;
	dirty: boolean;
};

const rails = Array.from(document.querySelectorAll<HTMLElement>("[data-rail]"));

if (rails.length > 0) {
	const states: RailState[] = rails.map((rail) => {
		const group = rail.closest<HTMLElement>("[data-rail-group]");
		return {
			rail,
			prev: group?.querySelector<HTMLButtonElement>("[data-rail-prev]") ?? null,
			next: group?.querySelector<HTMLButtonElement>("[data-rail-next]") ?? null,
			clientWidth: 0,
			scrollWidth: 0,
			scrollLeft: 0,
			step: 0,
			lastStart: undefined,
			lastEnd: undefined,
			dirty: true,
		};
	});

	const measure = (state: RailState) => {
		const { rail } = state;
		state.clientWidth = rail.clientWidth;
		state.scrollWidth = rail.scrollWidth;
		const first = rail.firstElementChild as HTMLElement | null;
		const gap =
			Number.parseFloat(getComputedStyle(rail).columnGap || "0") || 0;
		state.step = (first?.offsetWidth ?? state.clientWidth * 0.8) + gap;
		state.dirty = false;
	};

	registerFrameTask({
		read() {
			for (const state of states) {
				if (state.dirty) measure(state);
				state.scrollLeft = state.rail.scrollLeft;
			}
		},
		write() {
			for (const state of states) {
				const atStart = state.scrollLeft <= 4;
				const atEnd =
					state.scrollLeft + state.clientWidth >= state.scrollWidth - 4;
				if (atStart !== state.lastStart) {
					state.lastStart = atStart;
					if (state.prev) state.prev.disabled = atStart;
					state.rail.dataset.railStart = String(atStart);
				}
				if (atEnd !== state.lastEnd) {
					state.lastEnd = atEnd;
					if (state.next) state.next.disabled = atEnd;
					state.rail.dataset.railEnd = String(atEnd);
				}
			}
		},
	});

	const markDirty = () => {
		for (const state of states) state.dirty = true;
		scheduleFrame();
	};

	window.addEventListener("resize", markDirty);
	window.addEventListener("load", markDirty);
	if (typeof ResizeObserver !== "undefined") {
		const observer = new ResizeObserver(markDirty);
		for (const state of states) observer.observe(state.rail);
	}
	for (const state of states) {
		state.rail.addEventListener("scroll", scheduleFrame, { passive: true });
	}

	const slideTo = (state: RailState, target: number) => {
		const max = state.scrollWidth - state.clientWidth;
		const destination = Math.max(0, Math.min(max, target));

		if (reduceMotion) {
			state.rail.scrollLeft = destination;
			return;
		}

		const start = state.rail.scrollLeft;
		const distance = destination - start;
		const duration = 520;
		const started = performance.now();
		const previousSnap = state.rail.style.scrollSnapType;

		// Snap points would jump the rail to the end; pause them while easing.
		state.rail.style.scrollSnapType = "none";

		const tick = (now: number) => {
			const progress = Math.min(1, (now - started) / duration);
			state.rail.scrollLeft = start + distance * easeOutCubic(progress);
			if (progress < 1) {
				requestAnimationFrame(tick);
			} else {
				state.rail.style.scrollSnapType = previousSnap;
			}
		};

		requestAnimationFrame(tick);
	};

	for (const state of states) {
		const step = () =>
			state.step || state.clientWidth * 0.8 || state.rail.clientWidth * 0.8;
		state.prev?.addEventListener("click", () =>
			slideTo(state, state.rail.scrollLeft - step()),
		);
		state.next?.addEventListener("click", () =>
			slideTo(state, state.rail.scrollLeft + step()),
		);
	}
}
