/**
 * One shared animation-frame scheduler for every scroll-driven handler.
 *
 * All tasks read their metrics in a read phase first, then write styles or
 * attributes in a second write phase. That prevents read-after-write layout
 * thrashing across independent page scripts.
 */

type FrameTask = {
	read: () => void;
	write: () => void;
};

type FrameRegistry = {
	tasks: Set<FrameTask>;
	scheduled: boolean;
	listening: boolean;
};

const REGISTRY_KEY = "__omFrameRegistry";

function registry(): FrameRegistry {
	const host = window as Window & {
		[REGISTRY_KEY]?: FrameRegistry;
	};
	if (!host[REGISTRY_KEY]) {
		host[REGISTRY_KEY] = {
			tasks: new Set(),
			scheduled: false,
			listening: false,
		};
	}
	return host[REGISTRY_KEY];
}

export function scheduleFrame() {
	const reg = registry();
	if (reg.scheduled) return;
	reg.scheduled = true;
	window.requestAnimationFrame(() => {
		reg.scheduled = false;
		for (const task of reg.tasks) task.read();
		for (const task of reg.tasks) task.write();
	});
}

export function registerFrameTask(task: FrameTask) {
	const reg = registry();
	reg.tasks.add(task);
	if (!reg.listening) {
		reg.listening = true;
		window.addEventListener("scroll", scheduleFrame, { passive: true });
		window.addEventListener("resize", scheduleFrame);
		window.addEventListener("load", scheduleFrame);
	}
	scheduleFrame();
	return () => {
		reg.tasks.delete(task);
	};
}
