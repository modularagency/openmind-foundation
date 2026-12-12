import schemaSql from "../../../migrations/0005_educators.sql?raw";
import seedSql from "../../../migrations/0006_educators_seed.sql?raw";
import { splitStatements } from "../sql";
import { workerBindings } from "../worker-env";
import type { LearningDatabase } from "../learning/db";

let ready: Promise<void> | null = null;

/** Idempotent directory schema and seed, run once per isolate. */
export async function ensureContactSchema(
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
			ready = null;
			throw error;
		});
	}

	await ready;
}

export function contactDb(): LearningDatabase | null {
	const bindings = workerBindings as { DB?: LearningDatabase } | undefined;
	return bindings?.DB ?? null;
}
