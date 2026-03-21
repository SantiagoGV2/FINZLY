// backend/src/infrastructure/routes/CategoryRoutes.ts
import { request, response, Router } from "express";
import { CategoryAdapter } from "../adapter/CategoryAdapter";
import { CategoryApplication } from "../../application/CategoryApplication";
import { CategoryController } from "../controller/CategoryController";
import { authenticateToken } from '../web/authMiddleware';

const router = Router();

const categoryAdapter = new CategoryAdapter();
const categoryApp = new CategoryApplication(categoryAdapter);
const categoryController = new CategoryController(categoryApp);

router.post("/categories", authenticateToken, async (request, response) =>{
    try {
        await categoryController.registerCategory(request, response);
    } catch (error) {
        console.error("Error en categoria:", error);
        response.status(400).json({message: "Error al crear la categoria"});
    }
});

router.put("/categories/:id", authenticateToken, async (request, response) =>{
    try {
        await categoryController.updateCategory(request, response);
    } catch (error) {
        console.error("Error al actualizar la categoria:", error);
        response.status(400).json({message: "Error al actaualizar la categoria"});
    }
});

router.delete("/categories/:id", authenticateToken, async (request, response) =>{
    try {
        await categoryController.deleteCategory(request, response);
    } catch (error) {
        console.error("Error al eliminar la categoria:", error);
        response.status(400).json({message: "Error al eliminar la categoria"});
    }
});

router.get("/categories", authenticateToken, async (request, response) =>{
    try {
        await categoryController.getAllCategories(request, response);
    } catch (error) {
        console.error("Error en categorias:", error);
        response.status(400).json({message: "Error al obtener las categorias"});
    }
});

router.get("/categories/:id", authenticateToken, async (request, response) =>{
    try {
        await categoryController.getCategoryById(request, response);
    } catch (error) {
        console.error("Error en buscar la categoria:", error);
        response.status(400).json({message: "Error al obtener la categoria"});
    }
});

router.get("/categories/name/:name", authenticateToken, async (request, response) =>{
    try {
        await categoryController.getCategoryByName(request, response);
    } catch (error) {
        console.error("Error en buscar el nombre:", error);
        response.status(400).json({message: "Error al obtener el nombre"});
    }
});

router.get("/categories/type/:type", authenticateToken, async (request, response) =>{
    try{
        await categoryController.getCategoryByType(request, response);
    }catch (error){
        console.error("Error en buscar el tipo:", error);
        response.status(400).json({message: "Error al obtener el tipo"});
    }
});

export default router;