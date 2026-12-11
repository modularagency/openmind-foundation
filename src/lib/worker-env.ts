import { env } from "virtual:emdash/env";

/**
 * Worker bindings and secrets. EmDash's virtual module re-exports Cloudflare's
 * `env` under the Cloudflare adapter and is undefined elsewhere.
 */
export const workerBindings = env;
