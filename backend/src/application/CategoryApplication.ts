import { Category } from "../domain/Category";
import { CategoryPort } from "../domain/CategoryPort";

export class CategoryApplication{
    private port: CategoryPort;

    constructor(port: CategoryPort){
        this.port = port;
    }

    async createCategory(category:Omit<Category,"cat_id">): Promise<number>{
        return await this.port.createCategory(category);
    }

    async updateCategory(id:number, category: Partial<Category>): Promise<boolean>{
        const existingCategory = await this.port.getCategoryById(id);
        if(!existingCategory){
            throw new Error("La categoria no existe");
        }

        return await this.port.updateCategory(id, category);
    }

    async deleteCategory(id:number): Promise<boolean>{
        const existingCategory = await this.port.getCategoryById(id);
        if(!existingCategory){
            throw new Error("No se econtró la categoria");
        }

        return await this.port.deleteCategory(id);
    }

    async getAllCategories(): Promise<Category[]>{
        return await this.port.getAllCategories();
    }

    async getCategoryById(id:number): Promise<Category | null>{
        return await this.port.getCategoryById(id);
    }

    async getCategoryByName(name:string): Promise<Category | null>{
        return await this.port.getCategoryByName(name);
    }
    async getCategoryByType(type: "ingreso" | "gasto"): Promise<Category[]>{
        return await this.port.getCategoryByType(type);
    }
}