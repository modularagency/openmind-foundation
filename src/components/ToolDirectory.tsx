import { useMemo, useState } from "react";
import { filterTools } from "../lib/filter-tools";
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
}

export default function ToolDirectory({ tools, searchable = true }: Props) {
	const [category, setCategory] = useState<ToolCategory | "all">("all");
	const [query, setQuery] = useState("");

	const results = useMemo(
		() => filterTools(tools, category, searchable ? query : ""),
		[tools, category, query, searchable],
	);

	const reset = () => {
		setCategory("all");
		setQuery("");
	};

	return (
		<div className="directory">
			{searchable && (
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
			)}

			<div className="directory__filters">
				<div
					className="directory__chips"
					role="group"
					aria-label="Filter by category"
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
						Showing {results.length}{" "}
						{results.length === 1 ? "tool" : "tools"}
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
				<ul className="directory__grid">
					{results.map((tool) => (
						<li key={tool.slug}>
							<article className="card tool-card" data-category={tool.category}>
								<div className="tool-card__top">
									<span className="tool-card__glyph" aria-hidden="true">
										{tool.name.charAt(0).toUpperCase()}
									</span>
									<span className="tool-card__price">
										{PRICING_LABELS[tool.pricing]}
									</span>
								</div>
								<h3>{tool.name}</h3>
								<p>{tool.summary}</p>
								{tool.safetyNote && (
									<p className="tool-card__safety">
										<span>Worth knowing</span>
										{tool.safetyNote}
									</p>
								)}
								<div className="card__footer">
									{tool.costNote && <span>{tool.costNote}</span>}
									{tool.url && (
										<a
											className="btn btn--text tool-card__link"
											href={tool.url}
											target="_blank"
											rel="noopener noreferrer"
										>
											Visit site
											<span className="visually-hidden">
												{" "}
												(opens in a new tab)
											</span>
											<span aria-hidden="true"> ↗</span>
										</a>
									)}
								</div>
							</article>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
