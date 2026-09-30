import { Router } from "express";
import { PagoProgramadoAdapter } from "../adapter/PagoProgramadoAdapter";
import { PagoProgramadoApplication } from "../../application/PagoProgramadoApplication";
import { PagoProgramadoController } from "../controller/PagoProgramadoController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const papAdapter = new PagoProgramadoAdapter();
const papApp = new PagoProgramadoApplication(papAdapter);
const papController = new PagoProgramadoController(papApp);

router.use(authenticateToken);

router.get("/pagos-programados", (req, res) => papController.findAll(req, res));
router.get("/pagos-programados/:id", (req, res) => papController.findById(req, res));
router.post("/pagos-programados", (req, res) => papController.create(req, res));
router.put("/pagos-programados/:id", (req, res) => papController.update(req, res));
router.delete("/pagos-programados/:id", (req, res) => papController.delete(req, res));
router.post("/pagos-programados/:id/registrar", (req, res) => papController.registrarAhora(req, res));

export default router;
