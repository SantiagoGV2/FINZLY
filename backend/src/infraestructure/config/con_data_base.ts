import envs from "./enviroment-vars";
import { DataSource } from "typeorm";
import { UserEntity } from "../entities/UserEntity";
import { CategoryEntity } from "../entities/CategoryEntity";
import { TransactionEntity } from "../entities/TransactionEntity";
import { CuentaEntity } from "../entities/CuentaEntity";
import { MetaEntity } from "../entities/MetaEntity";
import { AporteMetaEntity } from "../entities/AporteMetaEntity";
import { DeudaEntity } from "../entities/DeudaEntity";
import { PagoDeudaEntity } from "../entities/PagoDeudaEntity";
import { PresupuestoEntity } from "../entities/PresupuestoEntity";
import { PagoProgramadoEntity } from "../entities/PagoProgramadoEntity";


export const AppDataSource = new DataSource({
    type: "postgres",
    host: envs.DB_HOST,
    port: Number(envs.DB_PORT),
    username: envs.DB_USER,
    password: envs.DB_PASSWORD,
    database: envs.DB_NAME,
    schema: envs.DB_SCHEMA,
    synchronize: false,
    logging: process.env.NODE_ENV === "development" ? (["query", "error"] as any) : (["error"] as any),
    entities: [UserEntity, CategoryEntity, TransactionEntity, CuentaEntity, MetaEntity, AporteMetaEntity, DeudaEntity, PagoDeudaEntity, PresupuestoEntity, PagoProgramadoEntity],
    migrations: ["dist/migrations/*.js"],
    migrationsTableName: "typeorm_migrations",
});

//Connect to Data Base

export const connectDB = async()=>{
    try {
        await AppDataSource.initialize();
        console.log("Database connected");
    } catch (error) {
        console.log("Error connecting to the DB:", error);
        process.exit(1);
    }
}