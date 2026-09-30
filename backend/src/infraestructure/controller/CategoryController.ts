import { Request, Response } from "express";
import { CategoryApplication } from "../../application/CategoryApplication";
import { CreateCategoryDto, UpdateCategoryDto } from "../dtos/Categories/category.dto";
import { AuthRequest } from "../web/authMiddleware";

const TIPOS_VALIDOS = ["ingreso", "gasto"] as const;
const COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export class CategoryController {
    constructor(private app: CategoryApplication) {}

    async createCategory(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const { cat_nombre, cat_tipo, cat_color, cat_icono }: CreateCategoryDto = req.body;

        if (!cat_nombre?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre requerido" } });
        if (cat_nombre.trim().length > 50)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre máximo 50 caracteres" } });
        if (cat_icono && cat_icono.length > 50)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Icono máximo 50 caracteres" } });
        if (!TIPOS_VALIDOS.includes(cat_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo debe ser 'ingreso' o 'gasto'" } });
        if (cat_color && !COLOR_REGEX.test(cat_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido (ej. #RRGGBB)" } });

        try {
            const id = await this.app.createCategory(usuarioId, {
                cat_nombre: cat_nombre.trim(),
                cat_tipo,
                cat_color: cat_color ?? "#9E9E9E",
                cat_icono: cat_icono ?? "category",
            });
            return res.status(201).json({ cat_id: id });
        } catch {
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async updateCategory(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const catId = parseInt(req.params.id);
        if (isNaN(catId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { cat_nombre, cat_tipo, cat_color, cat_icono }: UpdateCategoryDto = req.body;

        if (cat_color && !COLOR_REGEX.test(cat_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido" } });
        if (cat_tipo && !TIPOS_VALIDOS.includes(cat_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo inválido" } });

        try {
            const ok = await this.app.updateCategory(catId, usuarioId, { cat_nombre, cat_tipo, cat_color, cat_icono });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Categoría no encontrada" } });
            return res.status(200).json({ message: "Categoría actualizada" });
        } catch (error: any) {
            if (error.message === "Categoría no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async archiveCategory(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const catId = parseInt(req.params.id);
        if (isNaN(catId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.archiveCategory(catId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Categoría no encontrada" } });
            return res.status(200).json({ message: "Categoría archivada" });
        } catch (error: any) {
            if (error.message === "Categoría no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async getAllCategories(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const categories = await this.app.getAllCategories(usuarioId);
        return res.status(200).json(categories);
    }

    async getCategoryById(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const catId = parseInt(req.params.id);
        if (isNaN(catId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const category = await this.app.getCategoryById(catId, usuarioId);
        if (!category) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Categoría no encontrada" } });
        return res.status(200).json(category);
    }

    async getCategoriesByType(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const tipo = req.params.tipo as "ingreso" | "gasto";
        if (!TIPOS_VALIDOS.includes(tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo inválido" } });

        const categories = await this.app.getCategoriesByType(usuarioId, tipo);
        return res.status(200).json(categories);
    }
}
