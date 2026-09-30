import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import userRouter from "../routes/UserRoutes";
import categoryRouter from "../routes/CategoryRoutes";
import transactionRouter from "../routes/TransactionRoutes";
import cuentaRouter from "../routes/CuentaRoutes";
import metaRouter from "../routes/MetaRoutes";
import deudaRouter from "../routes/DeudaRoutes";
import presupuestoRouter from "../routes/PresupuestoRoutes";
import pagoProgramadoRouter from "../routes/PagoProgramadoRoutes";
import estadisticasRouter from "../routes/EstadisticasRoutes";

class App {
    private app: express.Application;

    constructor() {
        this.app = express();
        this.middleware();
        this.routes();
    }

    private middleware(): void {
        this.app.use(helmet());
        this.app.use(cors({
            origin: process.env.ALLOWED_ORIGIN ?? "http://localhost:5173",
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            allowedHeaders: ["Content-Type", "Authorization"],
        }));
        this.app.use(rateLimit({
            windowMs: 60 * 1000,
            max: 200,
            standardHeaders: true,
            legacyHeaders: false,
            message: { error: { code: "TOO_MANY_REQUESTS", message: "Demasiadas solicitudes. Intenta en un momento." } },
        }));
        this.app.use(express.json());
    }

    private routes(): void {
        this.app.use("/api", userRouter);
        this.app.use("/api", categoryRouter);
        this.app.use("/api", transactionRouter);
        this.app.use("/api", cuentaRouter);
        this.app.use("/api", metaRouter);
        this.app.use("/api", deudaRouter);
        this.app.use("/api", presupuestoRouter);
        this.app.use("/api", pagoProgramadoRouter);
        this.app.use("/api", estadisticasRouter);
    }

    getApp() {
        return this.app;
    }
}

export default new App().getApp();
