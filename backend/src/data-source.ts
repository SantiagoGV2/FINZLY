import "dotenv/config";
import { DataSource } from "typeorm";

export default new DataSource({
    type: "postgres",
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_MIGRATION_USER ?? process.env.DB_USER,
    password: process.env.DB_MIGRATION_PASSWORD ?? process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    schema: process.env.DB_SCHEMA ?? "finzly",
    synchronize: false,
    logging: false,
    entities: ["dist/**/*.entity.js"],
    migrations: ["dist/migrations/*.js"],
    migrationsTableName: "typeorm_migrations",
});
