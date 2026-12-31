declare module "virtual:emdash/env" {
	export const env: Record<string, unknown> | undefined;
}

declare const __OM_BUILD_ID__: string;

/** Vite inlines ?raw imports as strings, which lets the D1 schema live in SQL. */
declare module "*?raw" {
	const content: string;
	export default content;
}
