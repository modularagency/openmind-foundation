import { useMemo, useState } from "react";
import {
	filterRepos,
	repoCategories,
	repoCategoryLabels,
	type Repo,
	type RepoCategory,
} from "../../data/repos";

interface Props {
	repos: Repo[];
}

export default function RepoDirectory({ repos }: Props) {
	const [category, setCategory] = useState<RepoCategory | "all">("all");
	const [query, setQuery] = useState("");

	const results = useMemo(
		() => filterRepos(repos, category, query),
		[repos, category, query],
	);

	const reset = () => {
		setCategory("all");
		setQuery("");
	};

	return (
		<div className="repo-directory">
			<div className="repo-toolbar">
				<div className="repo-search">
					<label htmlFor="repo-search">Search repositories</label>
					<input
						id="repo-search"
						type="search"
						value={query}
						onChange={(event) => setQuery(event.currentTarget.value)}
						placeholder="Search by name, use or category"
						autoComplete="off"
					/>
				</div>

				<p className="repo-count" aria-live="polite">
					Showing {results.length}{" "}
					{results.length === 1 ? "repository" : "repositories"}
				</p>
			</div>

			<div
				className="repo-filters"
				role="group"
				aria-label="Filter repositories by category"
			>
				<button
					type="button"
					className="chip"
					aria-pressed={category === "all"}
					onClick={() => setCategory("all")}
				>
					All
				</button>
				{repoCategories.map((item) => (
					<button
						key={item.value}
						type="button"
						className="chip"
						aria-pressed={category === item.value}
						onClick={() => setCategory(item.value)}
					>
						{item.label}
					</button>
				))}
			</div>

			{results.length === 0 ? (
				<div className="repo-empty">
					<p>
						No repositories match that search. Try a different word, or
						choose All.
					</p>
					<button type="button" className="btn btn--tonal" onClick={reset}>
						Clear filters
					</button>
				</div>
			) : (
				<ul className="repo-grid">
					{results.map((repo) => (
						<li key={repo.slug}>
							<article className="repo-card om-card-interactive">
								<span className="repo-card__tag">
									{repoCategoryLabels[repo.category]}
								</span>
								<h3>{repo.name}</h3>
								<p>{repo.description}</p>
								<a
									className="btn btn--tonal repo-card__action om-card-link"
									href={repo.url}
									target="_blank"
									rel="noopener noreferrer"
								>
									View repository
									<span aria-hidden="true">→</span>
								</a>
							</article>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
