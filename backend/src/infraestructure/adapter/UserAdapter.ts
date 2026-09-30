import { AppDataSource } from "../config/con_data_base";
import { User, UserCredentials } from "../../domain/User";
import { NuevoUsuario, UserPort } from "../../domain/UserPort";
import { UserEntity } from "../entities/UserEntity";

export class UserAdapter implements UserPort {

    private toDomain(entity: UserEntity): User {
        return {
            usu_id: entity.usu_id,
            usu_nombre: entity.usu_nombre,
            usu_email: entity.usu_email,
            usu_moneda: entity.usu_moneda,
            usu_zona_horaria: entity.usu_zona_horaria,
            usu_activo: entity.usu_activo,
            usu_ultimo_acceso: entity.usu_ultimo_acceso,
            usu_creado_en: entity.usu_creado_en,
            usu_actualizado_en: entity.usu_actualizado_en,
        };
    }

    private toCredentials(entity: UserEntity): UserCredentials {
        return {
            usu_id: entity.usu_id,
            usu_email: entity.usu_email,
            usu_password_hash: entity.usu_password_hash,
            usu_activo: entity.usu_activo,
        };
    }

    async createUser(user: NuevoUsuario): Promise<number> {
        return AppDataSource.transaction(async (manager) => {
            const entity = manager.create(UserEntity, {
                usu_nombre: user.usu_nombre,
                usu_email: user.usu_email,
                usu_password_hash: user.usu_password_hash,
                usu_moneda: user.usu_moneda ?? "COP",
                usu_zona_horaria: user.usu_zona_horaria ?? "America/Bogota",
                usu_activo: true,
            });
            const saved = await manager.save(entity);
            await manager.query("SELECT finzly.crear_datos_iniciales($1)", [saved.usu_id]);
            return saved.usu_id;
        });
    }

    async updateUser(id: number, changes: Partial<Pick<User, 'usu_nombre' | 'usu_email' | 'usu_activo' | 'usu_ultimo_acceso'> & { usu_password_hash?: string }>): Promise<boolean> {
        const repo = AppDataSource.getRepository(UserEntity);
        const existing = await repo.findOne({ where: { usu_id: id } });
        if (!existing) throw new Error("Usuario no encontrado");
        Object.assign(existing, changes);
        await repo.save(existing);
        return true;
    }

    async deleteUser(id: number): Promise<boolean> {
        const repo = AppDataSource.getRepository(UserEntity);
        const existing = await repo.findOne({ where: { usu_id: id } });
        if (!existing) throw new Error("Usuario no encontrado");
        existing.usu_activo = false;
        await repo.save(existing);
        return true;
    }

    async getUserById(id: number): Promise<User | null> {
        const repo = AppDataSource.getRepository(UserEntity);
        const entity = await repo.findOne({ where: { usu_id: id } });
        return entity ? this.toDomain(entity) : null;
    }

    async getUserByEmail(email: string): Promise<User | null> {
        const repo = AppDataSource.getRepository(UserEntity);
        const entity = await repo.findOne({ where: { usu_email: email } });
        return entity ? this.toDomain(entity) : null;
    }

    async getCredentials(email: string): Promise<UserCredentials | null> {
        const repo = AppDataSource.getRepository(UserEntity);
        const entity = await repo.findOne({ where: { usu_email: email } });
        return entity ? this.toCredentials(entity) : null;
    }
}
