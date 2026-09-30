import { Repository } from "typeorm";
import { Presupuesto, PresupuestoConProgreso } from "../../domain/Presupuesto";
import { CambiosPresupuesto, NuevoPresupuesto, PresupuestoPort } from "../../domain/PresupuestoPort";
import { AppDataSource } from "../config/con_data_base";
import { PresupuestoEntity } from "../entities/PresupuestoEntity";

export class PresupuestoAdapter implements PresupuestoPort {

    private get repo(): Repository<PresupuestoEntity> {
        return AppDataSource.getRepository(PresupuestoEntity);
    }

    private toDomain(entity: PresupuestoEntity): Presupuesto {
        return {
            pre_id: entity.pre_id,
            pre_usuario_id: entity.pre_usuario_id,
            pre_categoria_id: entity.pre_categoria_id,
            pre_mes: entity.pre_mes,
            pre_monto_limite: entity.pre_monto_limite,
            pre_alerta_porcentaje: entity.pre_alerta_porcentaje,
        };
    }

    async create(data: NuevoPresupuesto): Promise<number> {
        const entity = this.repo.create({
            pre_usuario_id: data.pre_usuario_id,
            pre_categoria_id: data.pre_categoria_id,
            pre_tipo: 'gasto',
            pre_mes: data.pre_mes,
            pre_monto_limite: data.pre_monto_limite,
            pre_alerta_porcentaje: data.pre_alerta_porcentaje ?? 80,
        });
        const saved = await this.repo.save(entity);
        return saved.pre_id;
    }

    async update(id: number, usuarioId: number, changes: CambiosPresupuesto): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { pre_id: id, pre_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async delete(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { pre_id: id, pre_usuario_id: usuarioId } });
        if (!existing) return false;
        await this.repo.remove(existing);
        return true;
    }

    async findById(id: number, usuarioId: number): Promise<PresupuestoConProgreso | null> {
        const rows = await AppDataSource.query<PresupuestoConProgreso[]>(
            `SELECT p.pre_id, p.pre_usuario_id, p.pre_categoria_id, p.pre_mes::text AS pre_mes,
                    p.pre_monto_limite, p.pre_alerta_porcentaje,
                    v.cat_nombre, v.cat_color, v.cat_icono,
                    v.gastado, v.disponible, v.porcentaje_usado, v.en_alerta, v.excedido
             FROM finzly.vista_presupuestos v
             JOIN finzly.presupuestos p ON p.pre_id = v.pre_id
             WHERE v.pre_id = $1 AND v.usuario_id = $2`,
            [id, usuarioId]
        );
        return rows[0] ?? null;
    }

    async findRaw(id: number, usuarioId: number): Promise<Presupuesto | null> {
        const entity = await this.repo.findOne({ where: { pre_id: id, pre_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async findByMes(usuarioId: number, mes: string): Promise<PresupuestoConProgreso[]> {
        return AppDataSource.query<PresupuestoConProgreso[]>(
            `SELECT p.pre_id, p.pre_usuario_id, p.pre_categoria_id, p.pre_mes::text AS pre_mes,
                    p.pre_monto_limite, p.pre_alerta_porcentaje,
                    v.cat_nombre, v.cat_color, v.cat_icono,
                    v.gastado, v.disponible, v.porcentaje_usado, v.en_alerta, v.excedido
             FROM finzly.vista_presupuestos v
             JOIN finzly.presupuestos p ON p.pre_id = v.pre_id
             WHERE v.usuario_id = $1 AND p.pre_mes = $2::date
             ORDER BY v.cat_nombre`,
            [usuarioId, mes]
        );
    }

    async copiarMes(usuarioId: number, mesOrigen: string, mesDestino: string): Promise<number> {
        const result = await AppDataSource.query<{ count: string }[]>(
            `WITH origen AS (
                SELECT pre_categoria_id, pre_monto_limite, pre_alerta_porcentaje
                FROM finzly.presupuestos
                WHERE pre_usuario_id = $1 AND pre_mes = $2::date
            )
            INSERT INTO finzly.presupuestos
                (pre_usuario_id, pre_categoria_id, pre_tipo, pre_mes, pre_monto_limite, pre_alerta_porcentaje)
            SELECT $1, o.pre_categoria_id, 'gasto', $3::date, o.pre_monto_limite, o.pre_alerta_porcentaje
            FROM origen o
            ON CONFLICT (pre_usuario_id, pre_categoria_id, pre_mes) DO NOTHING
            RETURNING pre_id`,
            [usuarioId, mesOrigen, mesDestino]
        );
        return result.length;
    }
}
