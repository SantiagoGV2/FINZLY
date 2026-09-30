import { Router } from "express";
import { CategoryAdapter } from "../adapter/CategoryAdapter";
import { CategoryApplication } from "../../application/CategoryApplication";
import { CategoryController } from "../controller/CategoryController";
import { authenticateToken } from "../web/authMiddleware";

const router = Router();

const categoryAdapter = new CategoryAdapter();
const categoryApp = new CategoryApplication(categoryAdapter);
const categoryController = new CategoryController(categoryApp);

router.use(authenticateToken);

router.get("/categorias", (req, res) => categoryController.getAllCategories(req, res));
router.get("/categorias/tipo/:tipo", (req, res) => categoryController.getCategoriesByType(req, res));
router.get("/categorias/:id", (req, res) => categoryController.getCategoryById(req, res));
router.post("/categorias", (req, res) => categoryController.createCategory(req, res));
router.put("/categorias/:id", (req, res) => categoryController.updateCategory(req, res));
router.patch("/categorias/:id/archivar", (req, res) => categoryController.archiveCategory(req, res));

export default router;
