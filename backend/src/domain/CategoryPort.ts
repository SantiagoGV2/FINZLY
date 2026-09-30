import { Category } from "./Category";

export interface CategoryPort {
    createCategory(category: Omit<Category, "cat_id">): Promise<number>;
    updateCategory(id: number, usuarioId: number, changes: Partial<Pick<Category, 'cat_nombre' | 'cat_tipo' | 'cat_color' | 'cat_icono'>>): Promise<boolean>;
    archiveCategory(id: number, usuarioId: number): Promise<boolean>;
    getCategoryById(id: number, usuarioId: number): Promise<Category | null>;
    getAllCategories(usuarioId: number): Promise<Category[]>;
    getCategoriesByType(usuarioId: number, tipo: "ingreso" | "gasto"): Promise<Category[]>;
}
