import { Router } from "express";
import { PresupuestoAdapter } from "../adapter/PresupuestoAdapter";
import { PresupuestoApplication } from "../../application/PresupuestoApplication";
import { PresupuestoController } from "../controller/PresupuestoController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const presupuestoAdapter = new PresupuestoAdapter();
const presupuestoApp = new PresupuestoApplication(presupuestoAdapter);
const presupuestoController = new PresupuestoController(presupuestoApp);

router.use(authenticateToken);

router.get("/presupuestos", (req, res) => presupuestoController.findByMes(req, res));
router.get("/presupuestos/:id", (req, res) => presupuestoController.findById(req, res));
router.post("/presupuestos", (req, res) => presupuestoController.create(req, res));
router.put("/presupuestos/:id", (req, res) => presupuestoController.update(req, res));
router.delete("/presupuestos/:id", (req, res) => presupuestoController.delete(req, res));
router.post("/presupuestos/copiar-mes", (req, res) => presupuestoController.copiarMesAnterior(req, res));

export default router;
