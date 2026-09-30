import express from "express";
import helmet from "helmet";
import cors from "cors";
import userRouter from "../routes/UserRoutes";
import categoryRouter from "../routes/CategoryRoutes";
import transactionRouter from "../routes/TransactionRoutes";
import cuentaRouter from "../routes/CuentaRoutes";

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
        this.app.use(express.json());
    }

    private routes(): void {
        this.app.use("/api", userRouter);
        this.app.use("/api", categoryRouter);
        this.app.use("/api", transactionRouter);
        this.app.use("/api", cuentaRouter);
    }

    getApp() {
        return this.app;
    }
}

export default new App().getApp();
