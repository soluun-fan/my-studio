/** The one thing the app asks of its database: run a statement with parameters and get the rows. */
export type Database = { query: <Row>(sql: string, params?: unknown[]) => Promise<Row[]> };

/** `postgres`: the hosted database; `local`: a Postgres kept in this project's folder while developing; `none`: not connected. */
export type DatabaseKind = "postgres" | "local" | "none";
