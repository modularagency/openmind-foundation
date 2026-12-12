/**
 * Split a migration file into statements without breaking on semicolons inside
 * single-quoted strings (lesson Markdown contains them). Line comments are
 * dropped. D1's exec() is not reliable here, so callers run each statement.
 */
export function splitStatements(sql: string): string[] {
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
}
