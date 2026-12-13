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
		slug: "craft-anything",
		name: "Craft Anything",
		category: "agent-workflows",
		description:
			"A coding-agent companion that studies websites, apps, games and files, then helps you build, compare and refine a project, with a Clean room mode for outside evidence and a Deep mode for a closer look.",
		url: "https://github.com/storytold/craft-anything",
	},
	{
		slug: "threejs-parallax-skill",
		name: "Three.js Parallax Skill",
		category: "design-craft",
		description:
			"A ready-made agent skill for building scroll-driven parallax scenes with Three.js, layering depth planes without losing the reader.",
		url: "https://github.com/JudyZZ/threejs-parallax-skill",
	},
	{
		slug: "threejs-skills",
		name: "Three.js Skills",
		category: "design-craft",
		description:
			"A practical collection of agent skills for Three.js, covering scene setup, materials, lighting and interaction for 3D work in the browser.",
		url: "https://github.com/cloudai-x/threejs-skills",
	},
	{
		slug: "threejs-ai-skills",
		name: "Three.js AI Skills",
		category: "design-craft",
		description:
			"Another set of Three.js skills for coding assistants, focused on quick 3D prototypes, camera moves and clean scene structure.",
		url: "https://github.com/alton47/threejs-skills",
	},
	{
		slug: "mcp-for-blender",
		name: "MCP for Blender",
		category: "design-craft",
		description:
			"An MCP server that lets an AI agent inspect and drive Blender, so scenes, models and renders can be built from a conversation.",
		url: "https://github.com/ahujasid/mcp-for-blender",
	},
	{
		slug: "blender-skills",
		name: "Blender Skills",
		category: "design-craft",
		description:
			"A set of agent skills for Blender workflows, from modelling and materials to scene assembly and rendering.",
		url: "https://github.com/arjun988/blender-skills",
	},
	{
		slug: "blender-mcp-assembly-skill",
		name: "Blender MCP Assembly Skill",
		category: "design-craft",
		description:
			"An assembly-focused Blender skill for agents, helping break a scene into parts, place them and keep the build organised.",
		url: "https://github.com/ProfRino/Blender-MCP-Assembly-Skill",
	},
	{
		slug: "ui-ux-pro-max-skill",
		name: "UI UX Pro Max Skill",
		category: "design-craft",
		description:
			"A design skill for coding agents that brings stronger layout, typography and interface judgement to front-end work.",
		url: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
	},
	{
		slug: "tailwind-skill",
		name: "Tailwind Skill",
		category: "web-local-ai",
		description:
			"An agent skill for working cleanly with Tailwind CSS, keeping utility classes readable and component styles consistent.",
		url: "https://github.com/firedev/tailwind-skill",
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
