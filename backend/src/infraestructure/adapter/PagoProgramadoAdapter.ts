import { Repository } from "typeorm";
import { PagoProgramado } from "../../domain/PagoProgramado";
import { CambiosPagoProgramado, NuevoPagoProgramado, PagoProgramadoPort, RegistroResult } from "../../domain/PagoProgramadoPort";
import { AppDataSource } from "../config/con_data_base";
import { PagoProgramadoEntity } from "../entities/PagoProgramadoEntity";

export class PagoProgramadoAdapter implements PagoProgramadoPort {

    private get repo(): Repository<PagoProgramadoEntity> {
        return AppDataSource.getRepository(PagoProgramadoEntity);
    }

    private toDomain(entity: PagoProgramadoEntity): PagoProgramado {
        return {
            pap_id: entity.pap_id,
            pap_usuario_id: entity.pap_usuario_id,
            pap_cuenta_id: entity.pap_cuenta_id,
            pap_categoria_id: entity.pap_categoria_id,
            pap_tipo: entity.pap_tipo,
            pap_nombre: entity.pap_nombre,
            pap_monto: entity.pap_monto,
            pap_frecuencia: entity.pap_frecuencia,
            pap_fecha_inicio: entity.pap_fecha_inicio,
            pap_fecha_fin: entity.pap_fecha_fin,
            pap_proxima_fecha: entity.pap_proxima_fecha,
            pap_dias_recordatorio: entity.pap_dias_recordatorio,
            pap_registro_automatico: entity.pap_registro_automatico,
            pap_activo: entity.pap_activo,
        };
    }

    async create(data: NuevoPagoProgramado): Promise<number> {
        const entity = this.repo.create({
            pap_usuario_id: data.pap_usuario_id,
            pap_cuenta_id: data.pap_cuenta_id,
            pap_categoria_id: data.pap_categoria_id,
            pap_tipo: data.pap_tipo,
            pap_nombre: data.pap_nombre,
            pap_monto: data.pap_monto,
            pap_frecuencia: data.pap_frecuencia,
            pap_fecha_fin: data.pap_fecha_fin ?? null,
            pap_proxima_fecha: data.pap_proxima_fecha,
            pap_dias_recordatorio: data.pap_dias_recordatorio ?? 3,
            pap_registro_automatico: data.pap_registro_automatico ?? false,
            pap_activo: true,
        });
        const saved = await this.repo.save(entity);
        return saved.pap_id;
    }

    async update(id: number, usuarioId: number, changes: CambiosPagoProgramado): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { pap_id: id, pap_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async delete(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { pap_id: id, pap_usuario_id: usuarioId } });
        if (!existing) return false;
        await this.repo.remove(existing);
        return true;
    }

    async findById(id: number, usuarioId: number): Promise<PagoProgramado | null> {
        const entity = await this.repo.findOne({ where: { pap_id: id, pap_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async findAll(usuarioId: number, soloActivos = true): Promise<PagoProgramado[]> {
        const where: any = { pap_usuario_id: usuarioId };
        if (soloActivos) where.pap_activo = true;
        const entities = await this.repo.find({ where, order: { pap_proxima_fecha: "ASC" } });
        return entities.map(e => this.toDomain(e));
    }

    async registrarAhora(id: number, usuarioId: number, nuevaFecha: string, activo: boolean): Promise<RegistroResult> {
        return AppDataSource.transaction(async (manager) => {
            const pago = await manager.findOne(PagoProgramadoEntity, {
                where: { pap_id: id, pap_usuario_id: usuarioId }
            });

            const [traResult] = await manager.query(
                `INSERT INTO finzly.transacciones
                    (tra_usuario_id, tra_tipo, tra_cuenta_id, tra_categoria_id,
                     tra_monto, tra_descripcion, tra_fecha, tra_pago_programado_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7::date, $8)
                 RETURNING tra_id`,
                [pago!.pap_usuario_id, pago!.pap_tipo, pago!.pap_cuenta_id, pago!.pap_categoria_id,
                 pago!.pap_monto, pago!.pap_nombre, pago!.pap_proxima_fecha, pago!.pap_id]
            );

            await manager.query(
                `UPDATE finzly.pagos_programados
                 SET pap_proxima_fecha = $1::date, pap_activo = $2
                 WHERE pap_id = $3`,
                [nuevaFecha, activo, id]
            );

            return { tra_id: traResult.tra_id, pap_proxima_fecha: nuevaFecha, pap_activo: activo };
        });
    }
}
