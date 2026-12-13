import type { ToolCatalogueEntry } from "../../lib/types";
import coding from "./coding-web.json";
import images from "./images-design.json";
import learning from "./learning-accessibility.json";
import meetings from "./meetings-notes.json";
import privacy from "./privacy-local.json";
import research from "./research-factcheck.json";
import safety from "./safety-scams.json";
import video from "./video-audio.json";
import writing from "./writing-admin.json";

/**
 * The curated directory. Each category file is the single source for both the
 * CMS seed and the starter fallback; run `npm run sync:tools` after edits.
 */
export const TOOLS_CATALOGUE = [
	...writing,
	...research,
	...images,
	...video,
	...meetings,
	...coding,
	...learning,
	...privacy,
	...safety,
] as unknown as ToolCatalogueEntry[];
