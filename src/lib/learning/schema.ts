import schemaSql from "../../../migrations/0001_learning.sql?raw";
import seedSql from "../../../migrations/0002_learning_seed.sql?raw";
import { workerBindings } from "../worker-env";
import type { LearningDatabase } from "./db";

/**
 * The migrations directory is the source of truth. The statements are
 * idempotent (CREATE IF NOT EXISTS, INSERT OR IGNORE), so running them before
 * the first learning request is safe on a fresh database and a no-op after a
 * `wrangler d1 migrations apply`.
 */
let ready: Promise<void> | null = null;

const splitStatements = (sql: string): string[] => {
	const statements: string[] = [];
	let current = "";
	let inString = false;

	for (let index = 0; index < sql.length; index += 1) {
		const character = sql[index];

		if (!inString && character === "-" && sql[index + 1] === "-") {
			while (index < sql.length && sql[index] !== "\n") index += 1;
			current += "\n";
			continue;
		}

		if (character === "'") {
			if (inString && sql[index + 1] === "'") {
				current += "''";
				index += 1;
				continue;
			}
			inString = !inString;
		}

		if (character === ";" && !inString) {
			const statement = current.trim();
			if (statement) statements.push(statement);
			current = "";
			continue;
		}

		current += character;
	}

	const tail = current.trim();
	if (tail) statements.push(tail);
	return statements;
};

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
