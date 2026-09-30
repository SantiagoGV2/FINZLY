import { Category } from "../domain/Category";
import { CategoryPort } from "../domain/CategoryPort";

export class CategoryApplication {
    private port: CategoryPort;

    constructor(port: CategoryPort) {
        this.port = port;
    }

    async createCategory(usuarioId: number, data: Pick<Category, 'cat_nombre' | 'cat_tipo' | 'cat_color' | 'cat_icono'>): Promise<number> {
        return this.port.createCategory({
            cat_usuario_id: usuarioId,
            cat_nombre: data.cat_nombre,
            cat_tipo: data.cat_tipo,
            cat_color: data.cat_color,
            cat_icono: data.cat_icono,
            cat_archivada: false,
        });
    }

    async updateCategory(id: number, usuarioId: number, changes: Partial<Pick<Category, 'cat_nombre' | 'cat_tipo' | 'cat_color' | 'cat_icono'>>): Promise<boolean> {
        const existing = await this.port.getCategoryById(id, usuarioId);
        if (!existing) throw new Error("Categoría no encontrada");
        return this.port.updateCategory(id, usuarioId, changes);
    }

    async archiveCategory(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.port.getCategoryById(id, usuarioId);
        if (!existing) throw new Error("Categoría no encontrada");
        return this.port.archiveCategory(id, usuarioId);
    }

    async getCategoryById(id: number, usuarioId: number): Promise<Category | null> {
        return this.port.getCategoryById(id, usuarioId);
    }

    async getAllCategories(usuarioId: number): Promise<Category[]> {
        return this.port.getAllCategories(usuarioId);
    }

    async getCategoriesByType(usuarioId: number, tipo: "ingreso" | "gasto"): Promise<Category[]> {
        return this.port.getCategoriesByType(usuarioId, tipo);
    }
}
