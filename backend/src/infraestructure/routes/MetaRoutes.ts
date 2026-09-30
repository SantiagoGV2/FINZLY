import { Router } from "express";
import { MetaAdapter } from "../adapter/MetaAdapter";
import { MetaApplication } from "../../application/MetaApplication";
import { MetaController } from "../controller/MetaController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const metaAdapter = new MetaAdapter();
const metaApp = new MetaApplication(metaAdapter);
const metaController = new MetaController(metaApp);

router.use(authenticateToken);

router.get("/metas", (req, res) => metaController.findAll(req, res));
router.get("/metas/:id", (req, res) => metaController.findById(req, res));
router.post("/metas", (req, res) => metaController.create(req, res));
router.put("/metas/:id", (req, res) => metaController.update(req, res));
router.patch("/metas/:id/completar", (req, res) => metaController.completar(req, res));
router.get("/metas/:id/aportes", (req, res) => metaController.getAportes(req, res));
router.post("/metas/:id/aportes", (req, res) => metaController.addAporte(req, res));

export default router;
