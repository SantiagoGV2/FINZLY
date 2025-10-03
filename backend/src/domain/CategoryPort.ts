import { Category } from "./Category";

export interface CategoryPort{
    createCategory(category: Omit<Category, "cat_id">): Promise<number>;
    updateCategory(id:number, category: Partial<Category>):Promise<boolean>;
    deleteCategory(id:number):Promise<boolean>;
    getAllCategories(): Promise<Category[]>;
    getCategoryById(id:number): Promise<Category | null>;
    getCategoryByName(name:string): Promise<Category | null>;
    getCategoryByType(type: "ingreso" | "gasto"): Promise<Category[]>;
}