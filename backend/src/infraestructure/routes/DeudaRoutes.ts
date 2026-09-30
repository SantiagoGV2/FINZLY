import { Router } from "express";
import { DeudaAdapter } from "../adapter/DeudaAdapter";
import { DeudaApplication } from "../../application/DeudaApplication";
import { DeudaController } from "../controller/DeudaController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const deudaAdapter = new DeudaAdapter();
const deudaApp = new DeudaApplication(deudaAdapter);
const deudaController = new DeudaController(deudaApp);

router.use(authenticateToken);

router.get("/deudas", (req, res) => deudaController.findAll(req, res));
router.get("/deudas/:id", (req, res) => deudaController.findById(req, res));
router.post("/deudas", (req, res) => deudaController.create(req, res));
router.put("/deudas/:id", (req, res) => deudaController.update(req, res));
router.patch("/deudas/:id/cancelar", (req, res) => deudaController.cancelar(req, res));
router.get("/deudas/:id/pagos", (req, res) => deudaController.getPagos(req, res));
router.post("/deudas/:id/pagos", (req, res) => deudaController.pagar(req, res));

export default router;
