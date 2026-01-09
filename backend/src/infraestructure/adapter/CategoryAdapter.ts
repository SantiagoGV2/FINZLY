import { Repository } from "typeorm";
import { Category } from "../../domain/Category";
import { CategoryPort } from "../../domain/CategoryPort";
import { CategoryEntity } from "../entities/CategoryEntity";
import { AppDataSource } from "../config/con_data_base";

export class CategoryAdapter implements CategoryPort{

    private categoryRepository: Repository<CategoryEntity>;

    constructor(){
        this.categoryRepository = AppDataSource.getRepository(CategoryEntity)
    }

    private toDomain(category: CategoryEntity): Category{
        return{
            cat_id: category.cat_id,
            cat_usuario_id: category.cat_usuario_id,
            cat_nombre: category.cat_nombre,
            cat_tipo: category.cat_tipo,
            cat_color: category.cat_color,
            cat_icono: category.cat_icono,
            cat_activo: category.cat_activo
        }
    }

    private toEntity (category: Omit<Category, "cat_id">): CategoryEntity {
        const categoryentity = new CategoryEntity();
        categoryentity.cat_usuario_id = category.cat_usuario_id;
        categoryentity.cat_nombre = category.cat_nombre;
        categoryentity.cat_tipo = category.cat_tipo;
        categoryentity.cat_color = category.cat_color;
        categoryentity.cat_icono = category.cat_icono;
        categoryentity.cat_activo = category.cat_activo !== undefined ? category.cat_activo : true;
        return categoryentity;
    }

    async createCategory(category: Omit<Category, "cat_id">): Promise<number> {
        try{
            const newCategory = this.toEntity(category);
            const savedCategory = await this.categoryRepository.save(newCategory);
            return savedCategory.cat_id;
        }catch (error){
            console.error("Error creating category", error);
            throw new Error("Error creating category");
        }
    }

    async updateCategory(id: number, category: Partial<Category>): Promise<boolean> {
        try {
            const existingCategory = await this.categoryRepository.findOne({where:{cat_id:id}});
            if(!existingCategory){
                throw new Error("Category not found");
            }

            Object.assign(existingCategory,{
                cat_nombre: category.cat_nombre ?? existingCategory.cat_nombre,
                cat_tipo: category.cat_tipo ?? existingCategory.cat_tipo,
                cat_color: category.cat_color ?? existingCategory.cat_color,
                cat_icono: category.cat_icono ?? existingCategory.cat_icono
            });

            await this.categoryRepository.save(existingCategory);
            return true;

        } catch (error) {
            console.error("Error updating category", error);
            throw new Error("Error updating category");
        }
    }

    async deleteCategory(id: number): Promise<boolean> {
        try {
            const existingCategory = await this.categoryRepository.findOne({where:{cat_id:id}});
            if(!existingCategory){
                throw new Error("Category not found");
            }
            await this.categoryRepository.remove(existingCategory);
            return true;
        } catch (error) {
            console.error("Error deleting category", error);
            throw new Error("Error deleting category");
        }
    }

    async getAllCategories(): Promise<Category[]> {
        try {
            const categories = await this.categoryRepository.find();
            return categories.map(this.toDomain);
        } catch (error) {
            console.error("Error fetching categories", error);
            throw new Error("Error fetching categories");
        }
    }

    async getCategoryById(id: number): Promise<Category | null> {
        try {
            const categoryId = await this.categoryRepository.findOne({where:{cat_id:id}});
            return categoryId ? this.toDomain(categoryId): null;
            
        } catch (error) {
            console.error("Error fetching category by ID", error);
            throw new Error("Error fetching category by ID");
        }
    }

    async getCategoryByName(name: string): Promise<Category | null> {
        try {
            const categoryName = await this.categoryRepository.findOne({where:{cat_nombre:name}});
            return categoryName ? this.toDomain(categoryName): null;
        } catch (error) {
            console.error("Error fetching category by name", error);
            throw new Error("Error fetching category by name");
        }
    }
    async getCategoryByType(type: "ingreso" | "gasto"): Promise<Category[]> {
        try {
            const categoriesByType = await this.categoryRepository.find({where:{cat_tipo:type}});
            return categoriesByType.map(this.toDomain);
        } catch (error) {
            console.error("Error fetching categories by type", error);
            throw new Error("Error fetching categories by type");
        }
    }
}