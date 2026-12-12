import workshopsSql from "../../../migrations/0003_workshops.sql?raw";
import workshopsSeedSql from "../../../migrations/0004_workshops_seed.sql?raw";
import { splitStatements } from "../sql";
import { workerBindings } from "../worker-env";
import type { LearningDatabase } from "../learning/db";

let ready: Promise<void> | null = null;

/** Idempotent workshop schema and seed, run once per isolate. */
export async function ensureWorkshopSchema(
	db: LearningDatabase,
): Promise<void> {
	if (!ready) {
		ready = (async () => {
			for (const statement of splitStatements(workshopsSql)) {
				await db.prepare(statement).run();
			}
			for (const statement of splitStatements(workshopsSeedSql)) {
				await db.prepare(statement).run();
			}
		})().catch((error) => {
			ready = null;
			throw error;
		});
	}

	await ready;
}

export function workshopDb(): LearningDatabase | null {
	const bindings = workerBindings as { DB?: LearningDatabase } | undefined;
	return bindings?.DB ?? null;
}
