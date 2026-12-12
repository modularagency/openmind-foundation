import { useEffect, useMemo, useRef, useState } from "react";
import { filterTools } from "../lib/filter-tools";
import ToolLogo from "./ToolLogo";
import {
	PRICING_LABELS,
	TOOL_CATEGORIES,
	TOOL_CATEGORY_LABELS,
	type ToolCategory,
	type ToolView,
} from "../lib/types";

interface Props {
	tools: ToolView[];
	searchable?: boolean;
	collapsible?: boolean;
}

/* Two clear rows of cards, then a sliver of the next row under the curtain. */
const CLEAR_ROWS = 2;
const PEEK_RATIO = 0.4;

const prefersReducedMotion = () =>
	typeof window !== "undefined" &&
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ToolDirectory({
	tools,
	searchable = true,
	collapsible = false,
}: Props) {
	const [category, setCategory] = useState<ToolCategory | "all">("all");
	const [query, setQuery] = useState("");
	const chipsRef = useRef<HTMLDivElement>(null);
	const gridRef = useRef<HTMLUListElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const [rail, setRail] = useState({
		canLeft: false,
		canRight: false,
	});
	const [expanded, setExpanded] = useState(false);
	const [columns, setColumns] = useState(3);
	const [collapsedMax, setCollapsedMax] = useState<number | null>(null);
	const [peekVisible, setPeekVisible] = useState<number | null>(null);
	const [expandedMax, setExpandedMax] = useState<number | null>(null);

	const results = useMemo(
		() => filterTools(tools, category, searchable ? query : ""),
		[tools, category, query, searchable],
	);

	const isFiltering =
		category !== "all" || (searchable && query.trim().length > 0);
	const showAll = !collapsible || expanded || isFiltering;
	const clearCount = columns * CLEAR_ROWS;
	const hasOverflow = collapsible && results.length > clearCount;
	const isCollapsed = collapsible && !isFiltering && !expanded && hasOverflow;
	const visible = showAll
		? results
		: results.slice(0, clearCount + columns);

	const syncRail = () => {
		const chips = chipsRef.current;
		if (!chips) return;
		setRail({
			canLeft: chips.scrollLeft > 4,
			canRight: chips.scrollLeft + chips.clientWidth < chips.scrollWidth - 4,
		});
	};

	useEffect(() => {
		const chips = chipsRef.current;
		if (!chips) return;
		syncRail();
		chips.addEventListener("scroll", syncRail, { passive: true });
		window.addEventListener("resize", syncRail);
		const observer =
			typeof ResizeObserver !== "undefined"
				? new ResizeObserver(syncRail)
				: null;
		observer?.observe(chips);
		return () => {
			chips.removeEventListener("scroll", syncRail);
			window.removeEventListener("resize", syncRail);
			observer?.disconnect();
		};
	}, []);

	/* Measure the card grid so the curtain cuts exactly at the peek line. */
	useEffect(() => {
		if (!collapsible) return;
		const grid = gridRef.current;
		if (!grid) return;

		const measure = () => {
			const template = window.getComputedStyle(grid).gridTemplateColumns;
			const nextColumns = Math.max(
				1,
				template.split(" ").filter(Boolean).length,
			);
			setColumns(nextColumns);

			if (isFiltering) {
				setCollapsedMax(null);
				setPeekVisible(null);
				return;
			}

			if (expanded) {
				setExpandedMax(grid.scrollHeight);
				return;
			}

			const firstPeek = grid.children[
				nextColumns * CLEAR_ROWS
			] as HTMLElement | undefined;

			if (!firstPeek) {
				setCollapsedMax(null);
				setPeekVisible(null);
				return;
			}

			const gridTop = grid.getBoundingClientRect().top;
			const peek = firstPeek.getBoundingClientRect();
			const visiblePeek = Math.round(peek.height * PEEK_RATIO);
			setPeekVisible(visiblePeek);
			setCollapsedMax(Math.round(peek.top - gridTop + visiblePeek));
		};

		measure();
		const observer =
			typeof ResizeObserver !== "undefined"
				? new ResizeObserver(measure)
				: null;
		observer?.observe(grid);
		window.addEventListener("resize", measure);
		return () => {
			observer?.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, [collapsible, expanded, isFiltering, results, columns]);

	const scrollToDirectory = () => {
		const frame = frameRef.current;
		if (!frame) return;
		const top = window.scrollY + frame.getBoundingClientRect().top - 96;
		window.scrollTo({
			top: Math.max(0, top),
			behavior: prefersReducedMotion() ? "auto" : "smooth",
		});
	};

	const expand = () => {
		const grid = gridRef.current;
		setExpandedMax(grid ? grid.scrollHeight : null);
		setExpanded(true);
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				if (grid) setExpandedMax(grid.scrollHeight);
			});
		});
	};

	const collapse = () => {
		const grid = gridRef.current;
		if (grid) setExpandedMax(grid.scrollHeight);
		setExpanded(false);
		scrollToDirectory();
	};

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
	};

	const maxHeight = isCollapsed
		? (collapsedMax ?? undefined)
		: expanded && collapsible && !isFiltering
			? (expandedMax ?? undefined)
			: undefined;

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
							placeholder="Search by name or what it does"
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
				{searchable && (
					<p className="directory__count" aria-live="polite">
						{isCollapsed
							? `Showing ${clearCount} of ${results.length} tools`
							: `Showing ${results.length} ${
									results.length === 1 ? "tool" : "tools"
								}`}
					</p>
				)}
			</div>

			{results.length === 0 ? (
				<div className="directory__empty">
					<p>
						{query.trim()
							? "No tools match that search. Try a different word, or choose All."
							: "Nothing in this category yet. Choose All to see every tool."}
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
						data-clipped={isCollapsed}
						style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
					>
						{visible.map((tool, index) => {
							const peeking = isCollapsed && index >= clearCount;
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
										className="card tool-card"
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
											{tool.safetyNote && (
												<p className="tool-card__safety">{tool.safetyNote}</p>
											)}
										</div>

										{tool.url && (
											<a
												className="btn btn--tonal tool-card__action"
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

					{isCollapsed && (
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

					{collapsible && !isFiltering && hasOverflow && (
						<div
							className={
								expanded
									? "directory__toggle directory__toggle--inline"
									: "directory__toggle"
							}
						>
							<button
								type="button"
								className="btn btn--tonal directory__toggle-btn"
								aria-expanded={expanded}
								aria-controls="tool-directory-grid"
								onClick={expanded ? collapse : expand}
							>
								{expanded
									? "Show fewer tools"
									: `Show all ${results.length} tools`}
							</button>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
