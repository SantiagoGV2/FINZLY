import { Repository } from "typeorm";
import { Category } from "../../domain/Category";
import { CategoryPort } from "../../domain/CategoryPort";
import { CategoryEntity } from "../entities/CategoryEntity";
import { AppDataSource } from "../config/con_data_base";

export class CategoryAdapter implements CategoryPort {

    private get repo(): Repository<CategoryEntity> {
        return AppDataSource.getRepository(CategoryEntity);
    }

    private toDomain(entity: CategoryEntity): Category {
        return {
            cat_id: entity.cat_id,
            cat_usuario_id: entity.cat_usuario_id,
            cat_nombre: entity.cat_nombre,
            cat_tipo: entity.cat_tipo,
            cat_color: entity.cat_color,
            cat_icono: entity.cat_icono,
            cat_archivada: entity.cat_archivada,
        };
    }

    async createCategory(category: Omit<Category, "cat_id">): Promise<number> {
        const entity = this.repo.create({
            cat_usuario_id: category.cat_usuario_id,
            cat_nombre: category.cat_nombre,
            cat_tipo: category.cat_tipo,
            cat_color: category.cat_color,
            cat_icono: category.cat_icono,
            cat_archivada: false,
        });
        const saved = await this.repo.save(entity);
        return saved.cat_id;
    }

    async updateCategory(id: number, usuarioId: number, changes: Partial<Pick<Category, 'cat_nombre' | 'cat_tipo' | 'cat_color' | 'cat_icono'>>): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { cat_id: id, cat_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async archiveCategory(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { cat_id: id, cat_usuario_id: usuarioId } });
        if (!existing) return false;
        existing.cat_archivada = true;
        await this.repo.save(existing);
        return true;
    }

    async getCategoryById(id: number, usuarioId: number): Promise<Category | null> {
        const entity = await this.repo.findOne({ where: { cat_id: id, cat_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async getAllCategories(usuarioId: number): Promise<Category[]> {
        const entities = await this.repo.find({ where: { cat_usuario_id: usuarioId } });
        return entities.map(e => this.toDomain(e));
    }

    async getCategoriesByType(usuarioId: number, tipo: "ingreso" | "gasto"): Promise<Category[]> {
        const entities = await this.repo.find({ where: { cat_usuario_id: usuarioId, cat_tipo: tipo } });
        return entities.map(e => this.toDomain(e));
    }
}
