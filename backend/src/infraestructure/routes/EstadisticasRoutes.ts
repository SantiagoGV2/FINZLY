import { Router } from "express";
import { EstadisticasController } from "../controller/EstadisticasController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();
const estadisticasController = new EstadisticasController();

router.use(authenticateToken);

router.get("/estadisticas/resumen", (req, res) => estadisticasController.resumenUsuario(req, res));
router.get("/estadisticas/mensual", (req, res) => estadisticasController.resumenMensual(req, res));
router.get("/estadisticas/categorias", (req, res) => estadisticasController.categoriasMes(req, res));
router.get("/estadisticas/ingresos", (req, res) => estadisticasController.ingresosMes(req, res));

export default router;
