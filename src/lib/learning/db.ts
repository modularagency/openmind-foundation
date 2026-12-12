/** The narrow slice of D1 this app uses, so the stores can be tested. */
export interface LearningStatement {
	bind(...values: unknown[]): LearningStatement;
	first<T = Record<string, unknown>>(): Promise<T | null>;
	all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
	run(): Promise<{ meta?: { changes?: number } } | unknown>;
}

export interface LearningDatabase {
	prepare(query: string): LearningStatement;
	exec(query: string): Promise<unknown>;
}
