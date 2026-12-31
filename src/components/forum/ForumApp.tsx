import { useEffect, useMemo, useState } from "react";
import type { SyntheticEvent } from "react";
import ForumIcon from "./ForumIcon";
import ForumThreadView from "./ForumThreadView";
import {
	type ForumArea,
	type ForumCategory,
	type ForumThread,
	type ForumThreadSummary,
} from "../../data/forum";

type ForumListItem = ForumThread | ForumThreadSummary;

const hasFullThread = (thread: ForumListItem): thread is ForumThread =>
	"body" in thread && "replies" in thread;

const replyCountOf = (thread: ForumListItem) =>
	"replyCount" in thread ? thread.replyCount : thread.replies.length;

interface Props {
	threads: ForumListItem[];
	categories: ForumCategory[];
	areas: ForumArea[];
	initialTopic?: string | null;
	initialArea?: string | null;
}

type SortKey = "latest" | "helpful" | "unanswered" | "local";

const SORTS: { key: SortKey; label: string }[] = [
	{ key: "latest", label: "Latest" },
	{ key: "helpful", label: "Most helpful" },
	{ key: "unanswered", label: "Unanswered" },
	{ key: "local", label: "Local first" },
];

const initials = (name: string) =>
	name
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");

const normalise = (value: string) => value.trim().toLowerCase();

const areaMatches = (area: ForumArea, query: string) => {
	if (!query) return true;
	const pool = [area.name, area.shortName, ...area.keywords, ...area.towns]
		.join(" ")
		.toLowerCase();
	return pool.includes(query) || query.includes(area.shortName.toLowerCase());
};

export default function ForumApp({
	threads,
	categories,
	areas,
	initialTopic,
	initialArea,
}: Props) {
	const [query, setQuery] = useState("");
	const [area, setArea] = useState(
		initialArea && areas.some((item) => item.slug === initialArea)
			? initialArea
			: "all",
	);
	const [topic, setTopic] = useState(
		initialTopic && categories.some((item) => item.slug === initialTopic)
			? initialTopic
			: "all",
	);
	const [sort, setSort] = useState<SortKey>("latest");
	const [localThreads, setLocalThreads] = useState<ForumThread[]>([]);
	const [selected, setSelected] = useState<ForumThread | null>(null);
	const openThread = async (thread: ForumListItem) => {
		if (hasFullThread(thread)) {
			setSelected(thread);
			return;
		}
		try {
			const response = await fetch(
				`/api/forum/thread?slug=${encodeURIComponent(thread.slug)}`,
				{ headers: { Accept: "application/json" } },
			);
			if (!response.ok) throw new Error("thread detail unavailable");
			const data = (await response.json()) as { thread?: ForumThread };
			if (data.thread) {
				setSelected(data.thread);
				return;
			}
		} catch {
			/* Fall through to the full thread page. */
		}
		window.location.assign(`/forum/thread/${thread.slug}`);
	};
	const [composerOpen, setComposerOpen] = useState(false);
	const [form, setForm] = useState({
		title: "",
		topic: categories[0]?.slug ?? "getting-started",
		area: areas[0]?.slug ?? "online-remote",
		venue: "",
		body: "",
		tags: "",
	});

	const allThreads = useMemo(
		() => [...localThreads, ...threads],
		[localThreads, threads],
	);
	const q = normalise(query);
	const filtersActive = Boolean(q) || area !== "all" || topic !== "all";

	const visibleAreas = useMemo(
		() => (q ? areas.filter((item) => areaMatches(item, q)) : areas),
		[areas, q],
	);

	const categoryFor = (slug: string) =>
		categories.find((item) => item.slug === slug);
	const areaFor = (slug: string) => areas.find((item) => item.slug === slug);

	const filtered = useMemo(() => {
		const result = allThreads.filter((thread) => {
			if (area !== "all" && thread.area !== area) return false;
			if (topic !== "all" && thread.topic !== topic) return false;
			if (!q) return true;

			const threadArea = areas.find((item) => item.slug === thread.area);
			const haystack = [
				thread.title,
				thread.excerpt,
				hasFullThread(thread) ? thread.body : "",
				thread.venue,
				thread.author,
				thread.role,
				thread.tags.join(" "),
				categoryFor(thread.topic)?.title ?? "",
				threadArea?.name ?? "",
				...(threadArea?.keywords ?? []),
				...(threadArea?.towns ?? []),
			]
				.join(" ")
				.toLowerCase();

			return haystack.includes(q) || (threadArea ? areaMatches(threadArea, q) : false);
		});

		return result.sort((a, b) => {
			if (sort === "helpful") return b.helpful - a.helpful;
			if (sort === "unanswered") {
				return (
					replyCountOf(a) - replyCountOf(b) || a.updated - b.updated
				);
			}
			if (sort === "local") {
				const score = (thread: ForumListItem) => {
					if (area !== "all") return thread.area === area ? 0 : 1;
					return thread.area === "online-remote" ? 1 : 0;
				};
				return score(a) - score(b) || a.updated - b.updated;
			}
			return a.updated - b.updated;
		});
	}, [allThreads, area, topic, q, sort, areas, categories]);

	const resetFilters = () => {
		setQuery("");
		setArea("all");
		setTopic("all");
		setSort("latest");
	};

	const chooseArea = (slug: string) => {
		setArea((current) => (current === slug ? "all" : slug));
		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		document.getElementById("forum-discussions")?.scrollIntoView({
			behavior: reduceMotion ? "auto" : "smooth",
			block: "start",
		});
	};

	const submitThread = (event: SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		const title = form.title.trim();
		const body = form.body.trim();
		if (!title || !body) return;
		const chosenArea = areaFor(form.area);
		const thread: ForumThread = {
			slug: `preview-${Date.now()}`,
			topic: form.topic,
			area: form.area,
			venue: form.venue.trim() || chosenArea?.name || "Online",
			title,
			excerpt:
				body.length > 150 ? `${body.slice(0, 147).trimEnd()}…` : body,
			body,
			author: "You",
			role: "Member",
			createdAt: "Just now",
			lastActivity: "Just now",
			updated: -1,
			tags: form.tags
				.split(",")
				.map((tag) => tag.trim())
				.filter(Boolean)
				.slice(0, 4),
			helpful: 0,
			replies: [],
		};
		setLocalThreads((previous) => [thread, ...previous]);
		setComposerOpen(false);
		setSelected(thread);
		setForm({
			title: "",
			topic: categories[0]?.slug ?? "getting-started",
			area: areas[0]?.slug ?? "online-remote",
			venue: "",
			body: "",
			tags: "",
		});
	};

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			if (selected) setSelected(null);
			else if (composerOpen) setComposerOpen(false);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [selected, composerOpen]);

	useEffect(() => {
		const open = composerOpen || Boolean(selected);
		if (!open) return;
		const previous = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = previous;
		};
	}, [composerOpen, selected]);

	const activeAreaName =
		area === "all" ? null : areaFor(area)?.shortName ?? "this area";
	const activeTopicName =
		topic === "all" ? null : categoryFor(topic)?.shortTitle ?? "this topic";

	return (
		<>
			<section className="forum-areas" aria-labelledby="forum-areas-title">
				<div className="container">
					<header className="forum-areas__head">
						<h2 id="forum-areas-title">Find your area</h2>
						<p>
							Pick a hub to see discussions tied to where sessions happen, or
							search a town, postcode area or venue in the filters.
						</p>
					</header>

					{visibleAreas.length > 0 ? (
						<div className="forum-areas__grid">
							{visibleAreas.map((item) => {
								const count = allThreads.filter(
									(thread) => thread.area === item.slug,
								).length;
								const active = area === item.slug;
								return (
									<button
										type="button"
										key={item.slug}
										className="forum-area"
										aria-pressed={active}
										onClick={() => chooseArea(item.slug)}
									>
										<span className="forum-area__top">
											<img
												src={item.image}
												alt=""
												width="96"
												height="96"
												loading="lazy"
												decoding="async"
											/>
											<span className="forum-area__count">
												{count} {count === 1 ? "thread" : "threads"}
											</span>
										</span>
										<span className="forum-area__name">{item.name}</span>
										<span className="forum-area__body">{item.description}</span>
										<span className="forum-area__towns">
											{item.towns.join(", ")}
										</span>
									</button>
								);
							})}
						</div>
					) : (
						<p className="forum-areas__none">
							No area hub matches “{query.trim()}”. You can still search the
							discussion list, or reset the filters in the rail.
						</p>
					)}
				</div>
			</section>

			<section
				className="forum-main"
				id="forum-discussions"
				aria-labelledby="forum-discussions-title"
			>
				<div className="container">
					<div className="forum-layout">
						<div className="forum-stream">
							<header className="forum-stream__head">
								<div>
									<h2 id="forum-discussions-title">Latest discussions</h2>
									<p className="forum-stream__count">
										{filtered.length}{" "}
										{filtered.length === 1 ? "discussion" : "discussions"}
										{activeAreaName ? ` in ${activeAreaName}` : ""}
										{activeTopicName ? ` about ${activeTopicName}` : ""}
										{q ? ` matching “${query.trim()}”` : ""}
									</p>
								</div>
								{filtersActive && (
									<button
										type="button"
										className="forum-clear"
										onClick={resetFilters}
									>
										<ForumIcon name="close" size={14} />
										Clear filters
									</button>
								)}
							</header>

							{filtered.length === 0 ? (
								<div className="forum-empty">
									<h3>Nothing matches those filters yet</h3>
									<p>
										Try a nearby town, a postcode area such as IV2 or EH2, or a
										venue name. If you are the first to ask, start the
										discussion.
									</p>
									<div className="forum-empty__actions">
										<button
											type="button"
											className="btn btn--tonal"
											onClick={resetFilters}
										>
											Clear search and filters
										</button>
										<button
											type="button"
											className="btn btn--filled"
											onClick={() => setComposerOpen(true)}
										>
											<ForumIcon name="plus" size={16} />
											Start a discussion
										</button>
									</div>
								</div>
							) : (
								<ol className="forum-threads">
									{filtered.map((thread) => {
										const threadCategory = categoryFor(thread.topic);
										const threadArea = areaFor(thread.area);
										const replied = replyCountOf(thread);
										return (
											<li key={thread.slug}>
												<article className="forum-thread">
													<header className="forum-thread__head">
														<span
															className="forum-avatar"
															aria-hidden="true"
														>
															{initials(thread.author)}
														</span>
														<span className="forum-thread__who">
															<span className="forum-thread__author">
																{thread.author}
															</span>
															<span className="forum-thread__role">
																{thread.role}
															</span>
														</span>
														<span className="forum-thread__time">
															{thread.lastActivity}
														</span>
													</header>

													<div className="forum-tagrow">
														<span className="forum-topic-pill">
															{threadCategory?.shortTitle ?? "Discussion"}
														</span>
														<span className="forum-area-tag">
															<ForumIcon name="location" size={13} />
															{threadArea?.shortName ?? "Online"}
														</span>
														{thread.solved && (
															<span className="forum-state forum-state--solved">
																<ForumIcon name="check" size={13} />
																Answered
															</span>
														)}
														{thread.pinned && (
															<span className="forum-state forum-state--pinned">
																<ForumIcon name="pin" size={13} />
																Pinned
															</span>
														)}
													</div>

													<h3 className="forum-thread__title">
														<button
															type="button"
															onClick={() => void openThread(thread)}
														>
															{thread.title}
														</button>
													</h3>
													<p className="forum-thread__excerpt">
														{thread.excerpt}
													</p>

													<footer className="forum-thread__foot">
														<span className="forum-thread__metrics">
															<span>
																<ForumIcon name="reply" size={15} />
																{replied}{" "}
																{replied === 1 ? "reply" : "replies"}
															</span>
															<span>
																<ForumIcon name="helpful" size={15} />
																{thread.helpful} helpful
															</span>
															<span className="forum-thread__venue">
																<ForumIcon name="location" size={15} />
																{thread.venue}
															</span>
														</span>
														<button
															type="button"
															className="forum-thread__open"
															onClick={() => void openThread(thread)}
														>
															Open discussion
															<span aria-hidden="true">→</span>
														</button>
													</footer>
												</article>
											</li>
										);
									})}
								</ol>
							)}
						</div>

						<aside className="forum-rail" aria-label="Forum filters">
							<div className="forum-rail__panel">
								<div className="forum-search">
									<label htmlFor="forum-area-search">
										Search your area or keyword
									</label>
									<div className="forum-search__field">
										<ForumIcon name="search" size={18} />
										<input
											id="forum-area-search"
											type="search"
											value={query}
											onChange={(event) => setQuery(event.target.value)}
											placeholder="Town, city, postcode or venue"
											autoComplete="off"
										/>
										{query && (
											<button
												type="button"
												className="forum-search__clear"
												onClick={() => setQuery("")}
												aria-label="Clear search"
											>
												<ForumIcon name="close" size={15} />
											</button>
										)}
									</div>
									<p className="forum-search__hint">
										Try Inverness, EH2, Online, or a library name.
									</p>
								</div>

								<fieldset className="forum-filter">
									<legend>Area</legend>
									<div className="forum-filter__pills">
										<button
											type="button"
											className="chip"
											aria-pressed={area === "all"}
											onClick={() => setArea("all")}
										>
											All areas
										</button>
										{areas.map((item) => (
											<button
												type="button"
												key={item.slug}
												className="chip"
												aria-pressed={area === item.slug}
												onClick={() => setArea(item.slug)}
											>
												{item.shortName}
											</button>
										))}
									</div>
								</fieldset>

								<fieldset className="forum-filter">
									<legend>Topic</legend>
									<div className="forum-filter__pills">
										<button
											type="button"
											className="chip"
											aria-pressed={topic === "all"}
											onClick={() => setTopic("all")}
										>
											All topics
										</button>
										{categories.map((item) => (
											<button
												type="button"
												key={item.slug}
												className="chip"
												aria-pressed={topic === item.slug}
												onClick={() => setTopic(item.slug)}
											>
												{item.shortTitle}
											</button>
										))}
									</div>
								</fieldset>

								<fieldset className="forum-filter">
									<legend>Sort</legend>
									<div className="forum-filter__pills">
										{SORTS.map((item) => (
											<button
												type="button"
												key={item.key}
												className="chip"
												aria-pressed={sort === item.key}
												onClick={() => setSort(item.key)}
											>
												{item.label}
											</button>
										))}
									</div>
								</fieldset>

								<button
									type="button"
									className="btn btn--filled forum-rail__cta"
									onClick={() => setComposerOpen(true)}
								>
									<ForumIcon name="plus" size={16} />
									Start a discussion
								</button>
							</div>
						</aside>
					</div>
				</div>
			</section>

			{composerOpen && (
				<div
					className="forum-drawer"
					role="dialog"
					aria-modal="true"
					aria-labelledby="forum-composer-title"
				>
					<button
						type="button"
						className="forum-drawer__scrim"
						onClick={() => setComposerOpen(false)}
						aria-label="Close new discussion panel"
					/>
					<div className="forum-drawer__panel">
						<header className="forum-drawer__head">
							<div>
								<h2 id="forum-composer-title">Start a discussion</h2>
								<p>
									Ask a question, share a local session, or leave a note for
									the next person.
								</p>
							</div>
							<button
								type="button"
								className="forum-thread-view__close"
								onClick={() => setComposerOpen(false)}
								aria-label="Close new discussion panel"
							>
								<ForumIcon name="close" size={20} />
							</button>
						</header>

						<form className="forum-drawer__form" onSubmit={submitThread}>
							<label className="forum-field">
								<span>Title</span>
								<input
									type="text"
									required
									autoFocus
									value={form.title}
									onChange={(event) =>
										setForm((previous) => ({
											...previous,
											title: event.target.value,
										}))
									}
									placeholder="A clear question in your own words"
								/>
							</label>

							<div className="forum-drawer__row">
								<label className="forum-field">
									<span>Topic</span>
									<select
										value={form.topic}
										onChange={(event) =>
											setForm((previous) => ({
												...previous,
												topic: event.target.value,
											}))
										}
									>
										{categories.map((item) => (
											<option key={item.slug} value={item.slug}>
												{item.shortTitle}
											</option>
										))}
									</select>
								</label>

								<label className="forum-field">
									<span>Teaching area</span>
									<select
										value={form.area}
										onChange={(event) =>
											setForm((previous) => ({
												...previous,
												area: event.target.value,
											}))
										}
									>
										{areas.map((item) => (
											<option key={item.slug} value={item.slug}>
												{item.name}
											</option>
										))}
									</select>
								</label>
							</div>

							<label className="forum-field">
								<span>Town, venue or postcode area (optional)</span>
								<input
									type="text"
									value={form.venue}
									onChange={(event) =>
										setForm((previous) => ({
											...previous,
											venue: event.target.value,
										}))
									}
									placeholder="For example Nairn, EH2, or a library name"
								/>
							</label>

							<label className="forum-field">
								<span>Your question or note</span>
								<textarea
									required
									rows={6}
									value={form.body}
									onChange={(event) =>
										setForm((previous) => ({
											...previous,
											body: event.target.value,
										}))
									}
									placeholder="What have you tried, and what would help?"
								/>
							</label>

							<label className="forum-field">
								<span>Tags (optional)</span>
								<input
									type="text"
									value={form.tags}
									onChange={(event) =>
										setForm((previous) => ({
											...previous,
											tags: event.target.value,
										}))
									}
									placeholder="first step, library, scams"
								/>
							</label>

							<p className="forum-drawer__reminder">
								Gentle reminder: no full names, addresses, passwords, bank
								details, or screenshots with personal information. A first name
								and the rough area are plenty.
							</p>

							<div className="forum-drawer__actions">
								<button
									type="button"
									className="btn btn--tonal"
									onClick={() => setComposerOpen(false)}
								>
									Cancel
								</button>
								<button type="submit" className="btn btn--filled">
									Post discussion
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{selected && (
				<div
					className="forum-detail"
					role="dialog"
					aria-modal="true"
					aria-label={selected.title}
				>
					<button
						type="button"
						className="forum-detail__scrim"
						onClick={() => setSelected(null)}
						aria-label="Close discussion"
					/>
					<div className="forum-detail__panel">
						<ForumThreadView
							thread={selected}
							onClose={() => setSelected(null)}
						/>
					</div>
				</div>
			)}
		</>
	);
}
