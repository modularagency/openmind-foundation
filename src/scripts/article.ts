import glossaryData from "../data/glossary.json";

interface GlossaryEntry {
	term: string;
	definition: string;
}

const GLOSSARY = glossaryData as GlossaryEntry[];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeRegExp(value: string) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function setupArticle() {
	const page = document.querySelector<HTMLElement>(".article-page");
	if (!page) return;

	setupTocAndProgress(page);
	setupCopyLink(page);
	setupTextSize(page);
	setupListen(page);
	setupGlossary(page);
}

function setupTocAndProgress(page: HTMLElement) {
	const links = Array.from(
		page.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"),
	);
	const headings = links
		.map((link) => document.getElementById(link.dataset.tocLink ?? ""))
		.filter((item): item is HTMLElement => item !== null);
	const copy = page.querySelector<HTMLElement>(".article-copy");

	const setActive = (id: string) => {
		for (const link of links) {
			const active = link.dataset.tocLink === id;
			link.classList.toggle("is-active", active);
			if (active) link.setAttribute("aria-current", "true");
			else link.removeAttribute("aria-current");
		}
	};

	const updateProgress = () => {
		if (!copy) return;
		const rect = copy.getBoundingClientRect();
		const start = rect.top + window.scrollY - 160;
		const end = rect.bottom + window.scrollY - window.innerHeight + 160;
		const raw = end > start ? (window.scrollY - start) / (end - start) : 0;
		const progress = Math.min(1, Math.max(0, raw));
		page.style.setProperty("--article-progress", progress.toFixed(4));
	};

	const pickActive = () => {
		if (headings.length === 0) {
			updateProgress();
			return;
		}
		let current = headings[0].id;
		for (const heading of headings) {
			if (heading.getBoundingClientRect().top <= 130) current = heading.id;
		}
		if (
			window.innerHeight + window.scrollY >=
			document.documentElement.scrollHeight - 6
		) {
			current = headings[headings.length - 1].id;
		}
		setActive(current);
		updateProgress();
	};

	if (headings.length > 0) {
		const observer = new IntersectionObserver(() => pickActive(), {
			rootMargin: "-96px 0px -55% 0px",
			threshold: [0, 0.25, 0.5, 1],
		});
		for (const heading of headings) observer.observe(heading);
	}

	let ticking = false;
	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		window.requestAnimationFrame(() => {
			pickActive();
			ticking = false;
		});
	};

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
	pickActive();

	for (const link of links) {
		link.addEventListener("click", (event) => {
			const id = link.dataset.tocLink;
			if (!id) return;
			const target = document.getElementById(id);
			if (!target) return;
			event.preventDefault();
			target.scrollIntoView({
				behavior: reduceMotion ? "auto" : "smooth",
				block: "start",
			});
			history.replaceState(null, "", `#${id}`);
		});
	}
}

function setupCopyLink(page: HTMLElement) {
	const button = page.querySelector<HTMLButtonElement>("[data-copy-link]");
	if (!button) return;
	const label = button.querySelector<HTMLElement>("[data-copy-label]");
	const toast = page.querySelector<HTMLElement>("[data-copy-toast]");
	let labelTimer = 0;
	let toastTimer = 0;

	const showToast = (text: string) => {
		if (!toast) return;
		toast.textContent = text;
		toast.classList.add("is-visible");
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(
			() => toast.classList.remove("is-visible"),
			2200,
		);
	};

	const copy = async () => {
		let copied = false;
		try {
			await navigator.clipboard.writeText(window.location.href);
			copied = true;
		} catch {
			try {
				const area = document.createElement("textarea");
				area.value = window.location.href;
				area.setAttribute("readonly", "");
				area.style.position = "fixed";
				area.style.opacity = "0";
				document.body.appendChild(area);
				area.select();
				const legacyDocument = document as unknown as {
					execCommand?: (command: string) => boolean;
				};
				copied = legacyDocument.execCommand?.("copy") ?? false;
				area.remove();
			} catch {
				copied = false;
			}
		}

		if (!copied) {
			showToast("Could not copy the link");
			return;
		}

		showToast("Link copied");
		if (label) {
			const original = label.dataset.label ?? label.textContent ?? "Copy link";
			label.dataset.label = original;
			label.textContent = "Copied";
			window.clearTimeout(labelTimer);
			labelTimer = window.setTimeout(() => {
				label.textContent = original;
			}, 2000);
		}
	};

	button.addEventListener("click", () => void copy());
}

function setupTextSize(page: HTMLElement) {
	const buttons = Array.from(
		page.querySelectorAll<HTMLButtonElement>("[data-text-size]"),
	);
	const status = page.querySelector<HTMLElement>("[data-size-status]");
	const storageKey = "openmind-article-text-size";
	let size = 18;

	try {
		const saved = Number(window.localStorage.getItem(storageKey));
		if (saved >= 15 && saved <= 22) size = saved;
	} catch {
		/* localStorage may be unavailable in private modes. */
	}

	const apply = () => {
		page.style.setProperty("--article-text-size", `${size}px`);
		if (status) status.textContent = `Article text size: ${size} pixels`;
		try {
			window.localStorage.setItem(storageKey, String(size));
		} catch {
			/* ignore */
		}
	};

	apply();
	for (const button of buttons) {
		button.addEventListener("click", () => {
			const direction = button.dataset.textSize;
			size = Math.max(15, Math.min(22, size + (direction === "up" ? 1 : -1)));
			apply();
		});
	}
}

function setupListen(page: HTMLElement) {
	const button = page.querySelector<HTMLButtonElement>("[data-listen]");
	if (!button) return;
	const label = button.querySelector<HTMLElement>("[data-listen-label]");
	const fill = button.querySelector<HTMLElement>("[data-listen-fill]");

	if (
		!("speechSynthesis" in window) ||
		typeof SpeechSynthesisUtterance === "undefined"
	) {
		button.hidden = true;
		return;
	}

	const synth = window.speechSynthesis;
	type ListenState = "idle" | "playing" | "paused";
	let state: ListenState = "idle";
	let chunks: string[] = [];
	let chunkIndex = 0;
	let completed = 0;
	let totalChars = 0;
	let estimateTimer = 0;
	let chunkStartedAt = 0;
	let chunkElapsedBeforePause = 0;
	let current: SpeechSynthesisUtterance | null = null;

	const setState = (next: ListenState) => {
		state = next;
		button.dataset.state = next;
		if (label) {
			label.textContent =
				next === "playing"
					? "Pause"
					: next === "paused"
						? "Resume"
						: "Listen to article";
		}
		button.setAttribute("aria-pressed", String(next === "playing"));
		button.setAttribute(
			"aria-label",
			next === "playing"
				? "Pause listening"
				: next === "paused"
					? "Resume listening"
					: "Listen to this article",
		);
	};

	const setProgress = (chars: number) => {
		if (!fill) return;
		const ratio = totalChars > 0 ? Math.min(1, Math.max(0, chars / totalChars)) : 0;
		fill.style.width = `${ratio * 100}%`;
	};

	const stopEstimate = () => {
		if (estimateTimer) window.clearInterval(estimateTimer);
		estimateTimer = 0;
	};

	const startEstimate = (chunk: string) => {
		stopEstimate();
		const estimated = Math.max(2500, chunk.length * 70);
		chunkStartedAt = performance.now();
		estimateTimer = window.setInterval(() => {
			if (state !== "playing") return;
			const elapsed =
				chunkElapsedBeforePause + (performance.now() - chunkStartedAt);
			const within = Math.min(chunk.length * 0.94, (elapsed / estimated) * chunk.length);
			setProgress(completed + within);
		}, 200);
	};

	const finish = () => {
		stopEstimate();
		current = null;
		setState("idle");
		setProgress(0);
	};

	const speakChunk = (index: number) => {
		if (index >= chunks.length) {
			finish();
			return;
		}
		chunkIndex = index;
		const chunk = chunks[index];
		const utterance = new SpeechSynthesisUtterance(chunk);
		utterance.lang = "en-GB";
		utterance.rate = 1;
		utterance.onboundary = (event) => {
			if (current !== utterance) return;
			if (typeof event.charIndex === "number") {
				setProgress(completed + event.charIndex);
			}
		};
		utterance.onend = () => {
			if (current !== utterance) return;
			completed += chunk.length;
			chunkElapsedBeforePause = 0;
			setProgress(completed);
			speakChunk(index + 1);
		};
		utterance.onerror = () => {
			if (current !== utterance) return;
			finish();
		};
		current = utterance;
		chunkElapsedBeforePause = 0;
		synth.speak(utterance);
		startEstimate(chunk);
	};

	const buildChunks = () => {
		const sources: string[] = [];
		const title = page.querySelector<HTMLElement>(".article-hero h1")?.textContent;
		const deck = page.querySelector<HTMLElement>(".article-deck")?.textContent;
		if (title?.trim()) {
			sources.push(`${title.trim()}. ${deck?.trim() ?? ""}`.trim());
		}
		const root = page.querySelector<HTMLElement>(".article-copy");
		if (root) {
			const nodes = root.querySelectorAll<HTMLElement>(
				"h2, h3, p, li, blockquote",
			);
			for (const node of nodes) {
				if (
					node.closest(
						"pre, code, figure, .emdash-embed, .emdash-code, .news-image, .glossary-card, script, style",
					)
				) {
					continue;
				}
				if (node.tagName === "P" && node.closest("li, blockquote")) continue;
				if (node.tagName === "LI" && node.querySelector("p")) continue;
				const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
				if (text) sources.push(text);
			}
		}

		const pieces: string[] = [];
		for (const source of sources) {
			let remaining = source;
			while (remaining.length > 220) {
				let cut = remaining.lastIndexOf(". ", 220);
				if (cut < 80) cut = remaining.lastIndexOf(" ", 220);
				if (cut < 40) cut = 220;
				pieces.push(remaining.slice(0, cut + 1).trim());
				remaining = remaining.slice(cut + 1).trim();
			}
			if (remaining) pieces.push(remaining);
		}
		return pieces.filter(Boolean);
	};

	button.addEventListener("click", () => {
		if (state === "playing") {
			synth.pause();
			chunkElapsedBeforePause += performance.now() - chunkStartedAt;
			stopEstimate();
			setState("paused");
			return;
		}
		if (state === "paused") {
			synth.resume();
			setState("playing");
			const chunk = chunks[chunkIndex] ?? "";
			if (chunk) startEstimate(chunk);
			return;
		}

		synth.cancel();
		current = null;
		stopEstimate();
		chunks = buildChunks();
		chunkIndex = 0;
		completed = 0;
		chunkElapsedBeforePause = 0;
		totalChars = chunks.reduce((sum, part) => sum + part.length, 0);
		if (chunks.length === 0) return;
		setProgress(0);
		setState("playing");
		speakChunk(0);
	});

	window.addEventListener("pagehide", () => {
		synth.cancel();
		stopEstimate();
	});
}

function setupGlossary(page: HTMLElement) {
	const root = page.querySelector<HTMLElement>(".article-copy");
	if (!root || GLOSSARY.length === 0) return;
	if (root.querySelector("[contenteditable='true']")) return;

	const terms = [...GLOSSARY].sort((a, b) => b.term.length - a.term.length);
	const lookup = new Map<string, GlossaryEntry>();
	for (const entry of terms) {
		const lower = entry.term.toLowerCase();
		lookup.set(lower, entry);
		lookup.set(`${lower}s`, entry);
		lookup.set(`${lower}es`, entry);
	}

	const pattern = new RegExp(
		`\\b(?:${terms.map((entry) => escapeRegExp(entry.term)).join("|")})(?:s|es)?\\b`,
		"gi",
	);

	const findEntry = (matched: string) => {
		const lower = matched.toLowerCase();
		return lookup.get(lower) ?? lookup.get(lower.replace(/(es|s)$/, ""));
	};

	const skipSelector =
		"a, h1, h2, h3, h4, h5, h6, pre, code, figure, figcaption, iframe, .emdash-embed, .emdash-code, .news-image, .glossary-term, .heading-anchor, script, style";

	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
		acceptNode(node) {
			const parent = node.parentElement;
			if (!parent) return NodeFilter.FILTER_REJECT;
			if (parent.closest(skipSelector)) return NodeFilter.FILTER_REJECT;
			if (!parent.closest("p, li, blockquote")) return NodeFilter.FILTER_REJECT;
			return NodeFilter.FILTER_ACCEPT;
		},
	});

	const nodes: Text[] = [];
	while (walker.nextNode()) {
		if (walker.currentNode instanceof Text) nodes.push(walker.currentNode);
	}

	const used = new Set<string>();
	const scan = (textNode: Text) => {
		if (!textNode.parentNode) return;
		const text = textNode.nodeValue ?? "";
		pattern.lastIndex = 0;
		let match: RegExpExecArray | null;
		while ((match = pattern.exec(text)) !== null) {
			const entry = findEntry(match[0]);
			if (!entry || used.has(entry.term)) continue;
			const start = match.index;
			const end = start + match[0].length;
			const word = textNode.splitText(start);
			const tail = word.splitText(end - start);
			const button = document.createElement("button");
			button.type = "button";
			button.className = "glossary-term";
			button.dataset.glossaryTerm = entry.term;
			button.setAttribute("aria-expanded", "false");
			button.textContent = word.nodeValue;
			word.replaceWith(button);
			used.add(entry.term);
			scan(tail);
			return;
		}
	};

	for (const node of nodes) scan(node);

	const buttons = Array.from(
		root.querySelectorAll<HTMLButtonElement>(".glossary-term"),
	);
	if (buttons.length === 0) return;

	const tooltip = document.createElement("div");
	tooltip.className = "glossary-card";
	tooltip.id = "glossary-tooltip";
	tooltip.setAttribute("role", "tooltip");
	tooltip.hidden = true;
	const termEl = document.createElement("p");
	termEl.className = "glossary-card__term";
	const defEl = document.createElement("p");
	defEl.className = "glossary-card__def";
	tooltip.appendChild(termEl);
	tooltip.appendChild(defEl);
	document.body.appendChild(tooltip);

	let active: HTMLButtonElement | null = null;
	let pinned = false;
	let hideTimer = 0;

	const position = (button: HTMLButtonElement) => {
		const rect = button.getBoundingClientRect();
		const width = tooltip.offsetWidth;
		const height = tooltip.offsetHeight;
		const margin = 16;
		let left = rect.left + rect.width / 2 - width / 2;
		left = Math.min(window.innerWidth - width - margin, Math.max(margin, left));
		let top = rect.bottom + 10;
		if (top + height > window.innerHeight - margin) {
			top = Math.max(margin, rect.top - height - 10);
		}
		tooltip.style.left = `${left}px`;
		tooltip.style.top = `${top}px`;
	};

	const show = (button: HTMLButtonElement) => {
		const entry = GLOSSARY.find(
			(item) => item.term === button.dataset.glossaryTerm,
		);
		if (!entry) return;
		window.clearTimeout(hideTimer);
		if (active && active !== button) active.setAttribute("aria-expanded", "false");
		active = button;
		termEl.textContent = entry.term;
		defEl.textContent = entry.definition;
		tooltip.hidden = false;
		button.setAttribute("aria-expanded", "true");
		position(button);
		tooltip.classList.add("is-visible");
	};

	const hide = () => {
		if (pinned) return;
		window.clearTimeout(hideTimer);
		tooltip.classList.remove("is-visible");
		if (active) active.setAttribute("aria-expanded", "false");
		hideTimer = window.setTimeout(() => {
			if (!pinned && !tooltip.matches(":hover")) {
				tooltip.hidden = true;
				active = null;
			}
		}, 140);
	};

	for (const button of buttons) {
		button.addEventListener("pointerenter", () => {
			if (window.matchMedia("(hover: hover)").matches) show(button);
		});
		button.addEventListener("pointerleave", () => {
			if (!pinned) hide();
		});
		button.addEventListener("focus", () => show(button));
		button.addEventListener("blur", () => {
			if (!pinned) hide();
		});
		button.addEventListener("click", (event) => {
			event.preventDefault();
			if (pinned && active === button) {
				pinned = false;
				hide();
			} else {
				pinned = true;
				show(button);
			}
		});
	}

	tooltip.addEventListener("pointerenter", () => window.clearTimeout(hideTimer));
	tooltip.addEventListener("pointerleave", () => {
		if (!pinned) hide();
	});

	document.addEventListener("pointerdown", (event) => {
		const target = event.target;
		if (
			target instanceof Node &&
			!tooltip.contains(target) &&
			!(target instanceof Element && target.closest(".glossary-term"))
		) {
			pinned = false;
			hide();
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key !== "Escape") return;
		pinned = false;
		hide();
	});

	window.addEventListener(
		"scroll",
		() => {
			if (active && !tooltip.hidden) position(active);
		},
		{ passive: true },
	);
	window.addEventListener("resize", () => {
		if (active && !tooltip.hidden) position(active);
	});
}

setupArticle();
