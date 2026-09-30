import { Router } from "express";
import { CuentaAdapter } from "../adapter/CuentaAdapter";
import { CuentaApplication } from "../../application/CuentaApplication";
import { CuentaController } from "../controller/CuentaController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const cuentaAdapter = new CuentaAdapter();
const cuentaApp = new CuentaApplication(cuentaAdapter);
const cuentaController = new CuentaController(cuentaApp);

router.use(authenticateToken);

router.get("/cuentas", (req, res) => cuentaController.findAll(req, res));
router.get("/cuentas/:id", (req, res) => cuentaController.findById(req, res));
router.post("/cuentas", (req, res) => cuentaController.create(req, res));
router.put("/cuentas/:id", (req, res) => cuentaController.update(req, res));
router.patch("/cuentas/:id/archivar", (req, res) => cuentaController.archive(req, res));

export default router;
