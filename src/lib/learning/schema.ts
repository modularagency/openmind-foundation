import schemaSql from "../../../migrations/0001_learning.sql?raw";
import seedSql from "../../../migrations/0002_learning_seed.sql?raw";
import { workerBindings } from "../worker-env";
import { splitStatements } from "../sql";
import type { LearningDatabase } from "./db";

/**
 * The migrations directory is the source of truth. The statements are
 * idempotent (CREATE IF NOT EXISTS, INSERT OR IGNORE), so running them before
 * the first learning request is safe on a fresh database and a no-op after a
 * `wrangler d1 migrations apply`.
 */
let ready: Promise<void> | null = null;

export async function ensureLearningSchema(
	db: LearningDatabase,
): Promise<void> {
	if (!ready) {
		ready = (async () => {
			for (const statement of splitStatements(schemaSql)) {
				await db.prepare(statement).run();
			}
			for (const statement of splitStatements(seedSql)) {
				await db.prepare(statement).run();
			}
		})().catch((error) => {
			// Let the next request try again after a transient D1 failure.
			ready = null;
			throw error;
		});
	}

	await ready;
}

/** The D1 binding, or null when the worker is running without it. */
export function learningDb(): LearningDatabase | null {
	const bindings = workerBindings as { DB?: LearningDatabase } | undefined;
	return bindings?.DB ?? null;
}

export { schemaSql, seedSql };
