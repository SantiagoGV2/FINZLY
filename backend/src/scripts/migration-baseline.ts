/**
 * Registra las migraciones existentes como "ya aplicadas" en la BD actual
 * sin ejecutar su SQL. Usar en BDs creadas manualmente (no via migration:run).
 *
 * Uso: npm run migration:baseline
 */
import "dotenv/config";
import { Client } from "pg";

const SCHEMA = process.env.DB_SCHEMA ?? "finzly";
const TABLE  = "typeorm_migrations";

const BASELINE_MIGRATIONS = [
    { timestamp: 1700000000000, name: "InitialSchema1700000000000" },
    { timestamp: 1759190400000, name: "AddVistaIngresosMes1759190400000" },
];

async function run(): Promise<void> {
    const client = new Client({
        host:     process.env.DB_HOST ?? "localhost",
        port:     Number(process.env.DB_PORT ?? 5432),
        user:     process.env.DB_MIGRATION_USER ?? process.env.DB_USER,
        password: process.env.DB_MIGRATION_PASSWORD ?? process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    await client.connect();

    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS ${SCHEMA}.${TABLE} (
                id        SERIAL PRIMARY KEY,
                timestamp BIGINT  NOT NULL,
                name      VARCHAR NOT NULL
            )
        `);

        for (const m of BASELINE_MIGRATIONS) {
            const { rowCount } = await client.query(
                `SELECT 1 FROM ${SCHEMA}.${TABLE} WHERE name = $1`,
                [m.name]
            );
            if (!rowCount) {
                await client.query(
                    `INSERT INTO ${SCHEMA}.${TABLE} (timestamp, name) VALUES ($1, $2)`,
                    [m.timestamp, m.name]
                );
                console.log(`  registered: ${m.name}`);
            } else {
                console.log(`  already ok: ${m.name}`);
            }
        }

        console.log("Baseline complete — migration:run is safe to run.");
    } finally {
        await client.end();
    }
}

run().catch((err) => {
    console.error("Baseline failed:", err.message);
    process.exit(1);
});
