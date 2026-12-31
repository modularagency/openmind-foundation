import { useEffect, useMemo, useRef, useState } from "react";
import { filterTools, sortToolsForDirectory } from "../lib/filter-tools";
import ToolLogo from "./ToolLogo";
import {
	PRICING_LABELS,
	TOOL_CATEGORIES,
	TOOL_CATEGORY_LABELS,
	TOOL_PRIVACY_LABELS,
	type ToolCategory,
	type ToolView,
} from "../lib/types";

interface Props {
	tools: ToolView[];
	totalCount?: number;
	catalogueUrl?: string;
	searchable?: boolean;
	collapsible?: boolean;
}

/* The homepage preview shows two clear rows, then a sliver of the next. */
const CLEAR_ROWS = 2;
const PEEK_RATIO = 0.4;
/* The full directory loads in steady pages rather than all at once. */
const PAGE_SIZE = 24;

const prefersReducedMotion = () =>
	typeof window !== "undefined" &&
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ToolDirectory({
	tools,
	totalCount,
	catalogueUrl,
	searchable = true,
	collapsible = false,
}: Props) {
	const totalAvailable = totalCount ?? tools.length;
	const [catalogue, setCatalogue] = useState<ToolView[]>(tools);
	const [catalogueLoaded, setCatalogueLoaded] = useState(
		!catalogueUrl || tools.length >= totalAvailable,
	);
	const [category, setCategory] = useState<ToolCategory | "all">("all");
	const [query, setQuery] = useState("");
	const [freeOnly, setFreeOnly] = useState(false);
	const [noAccount, setNoAccount] = useState(false);
	const [localOnly, setLocalOnly] = useState(false);
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const [columns, setColumns] = useState(3);
	const [collapsedMax, setCollapsedMax] = useState<number | null>(null);
	const [peekVisible, setPeekVisible] = useState<number | null>(null);
	const chipsRef = useRef<HTMLDivElement>(null);
	const gridRef = useRef<HTMLUListElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const [rail, setRail] = useState({
		canLeft: false,
		canRight: false,
	});

	useEffect(() => {
		if (catalogueLoaded || !catalogueUrl) return;
		let cancelled = false;
		fetch(catalogueUrl, { headers: { Accept: "application/json" } })
			.then(async (response) =>
				response.ok
					? ((await response.json()) as { tools?: ToolView[] })
					: null,
			)
			.then((data) => {
				if (cancelled || !Array.isArray(data?.tools)) return;
				setCatalogue(data.tools);
				setCatalogueLoaded(true);
			})
			.catch(() => {
				/* Keep the initial page of cards usable if the fetch fails. */
			});
		return () => {
			cancelled = true;
		};
	}, [catalogueLoaded, catalogueUrl]);

	const results = useMemo(
		() =>
			sortToolsForDirectory(
				filterTools(catalogue, {
					category,
					query: searchable ? query : "",
					freeOnly,
					noAccount,
					localOnly,
				}),
			),
		[catalogue, category, query, freeOnly, noAccount, localOnly, searchable],
	);

	const isFiltering =
		category !== "all" ||
		(searchable && query.trim().length > 0) ||
		freeOnly ||
		noAccount ||
		localOnly;

	const clearCount = columns * CLEAR_ROWS;
	const showCurtain = collapsible && !isFiltering && results.length > clearCount;
	const previewCount = clearCount + columns;
	const visible = collapsible
		? results.slice(0, showCurtain ? previewCount : PAGE_SIZE)
		: results.slice(0, visibleCount);

	/* A filter change starts the page again, so the count always matches. */
	useEffect(() => {
		setVisibleCount(PAGE_SIZE);
	}, [category, query, freeOnly, noAccount, localOnly]);

	useEffect(() => {
		const chips = chipsRef.current;
		if (!chips) return;
		let width = chips.clientWidth;
		let scrollWidth = chips.scrollWidth;
		let raf = 0;
		let last = { canLeft: false, canRight: false };

		const update = () => {
			raf = 0;
			const next = {
				canLeft: chips.scrollLeft > 4,
				canRight: chips.scrollLeft + width < scrollWidth - 4,
			};
			if (next.canLeft === last.canLeft && next.canRight === last.canRight) {
				return;
			}
			last = next;
			setRail(next);
		};

		const schedule = () => {
			if (!raf) raf = requestAnimationFrame(update);
		};

		const measure = () => {
			width = chips.clientWidth;
			scrollWidth = chips.scrollWidth;
			schedule();
		};

		schedule();
		chips.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", measure);
		const observer =
			typeof ResizeObserver !== "undefined"
				? new ResizeObserver(measure)
				: null;
		observer?.observe(chips);
		return () => {
			if (raf) cancelAnimationFrame(raf);
			chips.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", measure);
			observer?.disconnect();
		};
	}, []);

	/* Measure the card grid so the curtain cuts exactly at the peek line.
	   Reads stay in one pass and state only changes when the values differ. */
	useEffect(() => {
		if (!collapsible) return;
		const grid = gridRef.current;
		if (!grid) return;
		let raf = 0;

		const measure = () => {
			raf = 0;
			const template = window.getComputedStyle(grid).gridTemplateColumns;
			const nextColumns = Math.max(
				1,
				template.split(" ").filter(Boolean).length,
			);

			let nextPeek: number | null = null;
			let nextMax: number | null = null;
			if (!isFiltering) {
				const firstPeek = grid.children[
					nextColumns * CLEAR_ROWS
				] as HTMLElement | undefined;
				if (firstPeek) {
					const gridTop = grid.getBoundingClientRect().top;
					const peek = firstPeek.getBoundingClientRect();
					nextPeek = Math.round(peek.height * PEEK_RATIO);
					nextMax = Math.round(peek.top - gridTop + nextPeek);
				}
			}

			setColumns((value) => (value === nextColumns ? value : nextColumns));
			setPeekVisible((value) => (value === nextPeek ? value : nextPeek));
			setCollapsedMax((value) => (value === nextMax ? value : nextMax));
		};

		const schedule = () => {
			if (!raf) raf = requestAnimationFrame(measure);
		};

		schedule();
		const observer =
			typeof ResizeObserver !== "undefined"
				? new ResizeObserver(schedule)
				: null;
		observer?.observe(grid);
		window.addEventListener("resize", schedule);
		return () => {
			if (raf) cancelAnimationFrame(raf);
			observer?.disconnect();
			window.removeEventListener("resize", schedule);
		};
	}, [collapsible, isFiltering, results]);

	const scrollRail = (direction: -1 | 1) => {
		const chips = chipsRef.current;
		if (!chips) return;
		const amount = Math.max(180, Math.round(chips.clientWidth * 0.7));
		chips.scrollBy({
			left: direction * amount,
			behavior: prefersReducedMotion() ? "auto" : "smooth",
		});
	};

	const reset = () => {
		setCategory("all");
		setQuery("");
		setFreeOnly(false);
		setNoAccount(false);
		setLocalOnly(false);
	};

	const quickFilters = [
		{
			key: "free",
			label: "Free or free tier",
			active: freeOnly,
			toggle: () => setFreeOnly((value) => !value),
		},
		{
			key: "no-account",
			label: "No account needed",
			active: noAccount,
			toggle: () => setNoAccount((value) => !value),
		},
		{
			key: "local",
			label: "Runs locally",
			active: localOnly,
			toggle: () => setLocalOnly((value) => !value),
		},
	];

	const totalForCount = catalogueLoaded ? results.length : totalAvailable;
	const countLabel = collapsible
		? showCurtain
			? `Showing ${clearCount} of ${totalForCount} tools`
			: `Showing ${Math.min(PAGE_SIZE, results.length)} of ${totalForCount} ${
					totalForCount === 1 ? "match" : "matches"
				}`
		: `Showing ${visible.length} of ${totalForCount} ${
				totalForCount === 1 ? "tool" : "tools"
			}`;

	return (
		<div className="directory">
			{searchable && (
				<div className="directory__toolbar">
					<div className="directory__search">
						<label htmlFor="tool-search">Search tools</label>
						<input
							id="tool-search"
							type="search"
							value={query}
							onChange={(event) => setQuery(event.currentTarget.value)}
							placeholder="Search by name, task or keyword"
							autoComplete="off"
						/>
					</div>

					<div
						className="rail-controls directory__rail"
						role="group"
						aria-label="Scroll tool categories"
					>
						<button
							className="rail-button"
							type="button"
							aria-label="Scroll categories left"
							disabled={!rail.canLeft}
							onClick={() => scrollRail(-1)}
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M15 18l-6-6 6-6" />
							</svg>
						</button>
						<button
							className="rail-button"
							type="button"
							aria-label="Scroll categories right"
							disabled={!rail.canRight}
							onClick={() => scrollRail(1)}
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M9 6l6 6-6 6" />
							</svg>
						</button>
					</div>
				</div>
			)}

			<div className="directory__filters">
				<div
					className="directory__chips"
					role="group"
					aria-label="Filter by category"
					ref={chipsRef}
				>
					<button
						type="button"
						className="chip chip--discover"
						aria-pressed={category === "all"}
						onClick={() => setCategory("all")}
					>
						All
					</button>
					{TOOL_CATEGORIES.map((value) => (
						<button
							key={value}
							type="button"
							className="chip chip--discover"
							aria-pressed={category === value}
							onClick={() => setCategory(value)}
						>
							{TOOL_CATEGORY_LABELS[value]}
						</button>
					))}
				</div>

			</div>

			<div className="directory__subfilters">
				{searchable && (
					<div
						className="directory__quick"
						role="group"
						aria-label="Quick filters"
					>
						{quickFilters.map((filter) => (
							<button
								key={filter.key}
								type="button"
								className="chip chip--quick"
								aria-pressed={filter.active}
								onClick={filter.toggle}
							>
								{filter.label}
							</button>
						))}
					</div>
				)}

				<div className="directory__count-row">
					{searchable && (
						<p className="directory__count" aria-live="polite">
							{countLabel}
						</p>
					)}
					{isFiltering && (
						<button
							type="button"
							className="directory__reset"
							onClick={reset}
						>
							Clear filters
						</button>
					)}
				</div>
			</div>

			{results.length === 0 ? (
				<div className="directory__empty">
					<p>
						{query.trim()
							? "No tools match that search. Try a different word, or clear the filters."
							: "Nothing matches these filters. Clear them to see every tool."}
					</p>
					<button type="button" className="btn btn--tonal" onClick={reset}>
						Clear filters
					</button>
				</div>
			) : (
				<div className="directory__frame" ref={frameRef}>
					<ul
						id="tool-directory-grid"
						className="directory__grid"
						ref={gridRef}
						data-clipped={showCurtain}
						style={
							showCurtain && collapsedMax
								? { maxHeight: `${collapsedMax}px` }
								: undefined
						}
					>
						{visible.map((tool, index) => {
							const peeking = showCurtain && index >= clearCount;
							return (
								<li
									key={tool.slug}
									className={
										peeking
											? "directory__cell directory__cell--peeking"
											: "directory__cell"
									}
									aria-hidden={peeking || undefined}
								>
									<article
										className="card om-card-interactive tool-card"
										data-category={tool.category}
									>
										<div className="tool-card__top">
											<ToolLogo name={tool.name} domain={tool.domain} />
											<span className="tool-card__price">
												{PRICING_LABELS[tool.pricing]}
											</span>
										</div>

										<div className="tool-card__body">
											<h3>{tool.name}</h3>
											<p className="tool-card__summary">{tool.summary}</p>
											{tool.bestFor && (
												<p className="tool-card__best">
													<span>Best for:</span> {tool.bestFor}
												</p>
											)}
											{tool.safetyNote && (
												<p className="tool-card__safety">{tool.safetyNote}</p>
											)}
										</div>

										{tool.privacy && (
											<p className="tool-card__privacy">
												{TOOL_PRIVACY_LABELS[tool.privacy]}
											</p>
										)}

										{tool.url && (
											<a
												className="btn btn--tonal tool-card__action om-card-link"
												href={tool.url}
												target="_blank"
												rel="noopener noreferrer"
												tabIndex={peeking ? -1 : undefined}
											>
												Visit site
												<span className="visually-hidden">
													{" "}
													(opens in a new tab)
												</span>
												<span aria-hidden="true">↗</span>
											</a>
										)}
									</article>
								</li>
							);
						})}
					</ul>

					{showCurtain && (
						<div
							className="directory__curtain"
							aria-hidden="true"
							style={
								peekVisible
									? { height: `${peekVisible + 24}px` }
									: undefined
							}
						>
							<div className="directory__curtain-blur" />
							<div className="directory__curtain-tint" />
						</div>
					)}

					{!catalogueLoaded && (
						<p className="muted directory__loading">
							Loading all {totalAvailable} tools…
						</p>
					)}

					{collapsible ? (
						<div
							className={
								showCurtain
									? "directory__toggle"
									: "directory__toggle directory__toggle--inline"
							}
						>
							<a
								className="btn btn--tonal directory__toggle-btn"
								href="/tools"
							>
								{`Browse all ${totalAvailable} tools`}
							</a>
						</div>
					) : (
						visibleCount < results.length && (
							<div className="directory__footer">
								<button
									type="button"
									className="btn btn--tonal directory__more"
									onClick={() =>
										setVisibleCount((count) => count + PAGE_SIZE)
									}
								>
									{`Show ${Math.min(
										PAGE_SIZE,
										results.length - visibleCount,
									)} more`}
								</button>
							</div>
						)
					)}
				</div>
			)}
		</div>
	);
}
