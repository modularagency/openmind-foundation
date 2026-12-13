export type RepoCategory = "agent-workflows" | "design-craft" | "web-local-ai";

export interface Repo {
	slug: string;
	name: string;
	category: RepoCategory;
	description: string;
	url: string;
}

export const repoCategories: { value: RepoCategory; label: string }[] = [
	{ value: "agent-workflows", label: "Agent workflows" },
	{ value: "design-craft", label: "Design & craft" },
	{ value: "web-local-ai", label: "Web & local AI" },
];

export const repoCategoryLabels: Record<RepoCategory, string> = {
	"agent-workflows": "Agent workflows",
	"design-craft": "Design & craft",
	"web-local-ai": "Web & local AI",
};

export const repos: Repo[] = [
	{
		slug: "artex",
		name: "Artex",
		category: "design-craft",
		description:
			"A repository and workflow tool from the creative and engineering stack, explained in calm, plain English for learners exploring practical AI and software tools.",
		url: "https://github.com/xaccefy/artex-oc",
	},
	{
		slug: "counsel",
		name: "Counsel",
		category: "agent-workflows",
		description:
			"A multi-model orchestration and second-opinion workflow for cross-checking answers, plans and code across different AI models.",
		url: "https://github.com/jacob-bd/the-ai-counsel",
	},
	{
		slug: "rea",
		name: "REA (Reverse Engineer Anything)",
		category: "design-craft",
		description:
			"An open-source toolkit and workflow plugin for inspecting, understanding and breaking down how apps, interfaces and systems are built.",
		url: "https://github.com/morluto/rea",
	},
	{
		slug: "good-taste",
		name: "Good Taste",
		category: "design-craft",
		description:
			"A curated design and aesthetic quality benchmark focused on clean typography, layout restraint and high-craft user interfaces.",
		url: "https://github.com/Dragoon0x/taste-skills",
	},
	{
		slug: "superpowers",
		name: "Superpowers",
		category: "agent-workflows",
		description:
			"A structured skills and agent workflow repository that gives coding assistants repeatable habits for planning, debugging and shipping software cleanly.",
		url: "https://github.com/obra/superpowers",
	},
	{
		slug: "mem0",
		name: "Mem0",
		category: "agent-workflows",
		description:
			"A persistent memory layer for helping AI assistants retain context across sessions and workflows.",
		url: "https://github.com/mem0ai/mem0",
	},
	{
		slug: "composio",
		name: "Composio",
		category: "agent-workflows",
		description:
			"An integration and tool-calling repository for connecting AI agents to external apps, services and APIs.",
		url: "https://github.com/ComposioHQ/composio",
	},
	{
		slug: "emdash-cms",
		name: "EmDash CMS",
		category: "web-local-ai",
		description:
			"The lightweight, modern content management system powering fast edge-rendered Astro websites without heavy legacy plugin bloat.",
		url: "https://github.com/emdash-cms/emdash",
	},
	{
		slug: "astro",
		name: "Astro",
		category: "web-local-ai",
		description:
			"The modern web framework designed for fast, content-focused websites that ship minimal JavaScript by default.",
		url: "https://github.com/withastro/astro",
	},
	{
		slug: "ollama",
		name: "Ollama",
		category: "web-local-ai",
		description:
			"A straightforward local runtime for downloading and running open-weight language models privately on your own computer.",
		url: "https://github.com/ollama/ollama",
	},
	{
		slug: "google-gemini-demolab",
		name: "Google Gemini DemoLab",
		category: "design-craft",
		description:
			"A working lab of Gemini demos covering multiplane parallax storytelling, front-end design and deep research workflows, with practical notes you can borrow for your own projects.",
		url: "https://github.com/google-gemini/demolab",
	},
	{
		slug: "opencode",
		name: "OpenCode",
		category: "agent-workflows",
		description:
			"The open-source terminal coding agent and extensible workspace for building software with local or cloud models.",
		url: "https://github.com/sst/opencode",
	},
];

export const filterRepos = (
	items: Repo[],
	category: RepoCategory | "all",
	query: string,
) => {
	const q = query.trim().toLowerCase();
	return items.filter((repo) => {
		if (category !== "all" && repo.category !== category) return false;
		if (!q) return true;
		return [repo.name, repo.description, repoCategoryLabels[repo.category]]
			.join(" ")
			.toLowerCase()
			.includes(q);
	});
};
