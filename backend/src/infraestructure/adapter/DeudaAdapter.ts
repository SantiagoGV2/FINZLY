import { Repository } from "typeorm";
import { Deuda, DeudaConEstado, EstadoDeuda, PagoDeuda } from "../../domain/Deuda";
import { CambiosDeuda, DeudaPort, NuevaDeuda, NuevoPagoDeuda } from "../../domain/DeudaPort";
import { AppDataSource } from "../config/con_data_base";
import { DeudaEntity } from "../entities/DeudaEntity";
import { PagoDeudaEntity } from "../entities/PagoDeudaEntity";

export class DeudaAdapter implements DeudaPort {

    private get repo(): Repository<DeudaEntity> {
        return AppDataSource.getRepository(DeudaEntity);
    }

    private toDomain(entity: DeudaEntity): Deuda {
        return {
            deu_id: entity.deu_id,
            deu_usuario_id: entity.deu_usuario_id,
            deu_direccion: entity.deu_direccion,
            deu_contraparte: entity.deu_contraparte,
            deu_tipo: entity.deu_tipo,
            deu_monto_inicial: entity.deu_monto_inicial,
            deu_tasa_interes_ea: entity.deu_tasa_interes_ea,
            deu_cuota_mensual: entity.deu_cuota_mensual,
            deu_dia_pago: entity.deu_dia_pago,
            deu_fecha_inicio: entity.deu_fecha_inicio,
            deu_fecha_vencimiento: entity.deu_fecha_vencimiento,
            deu_estado: entity.deu_estado,
            deu_notas: entity.deu_notas,
            deu_fecha_pagada: entity.deu_fecha_pagada,
        };
    }

    async create(data: NuevaDeuda): Promise<number> {
        const entity = this.repo.create({
            deu_usuario_id: data.deu_usuario_id,
            deu_direccion: data.deu_direccion,
            deu_contraparte: data.deu_contraparte,
            deu_tipo: data.deu_tipo,
            deu_monto_inicial: data.deu_monto_inicial,
            deu_tasa_interes_ea: data.deu_tasa_interes_ea ?? "0",
            deu_cuota_mensual: data.deu_cuota_mensual ?? null,
            deu_dia_pago: data.deu_dia_pago ?? null,
            deu_fecha_vencimiento: data.deu_fecha_vencimiento ?? null,
            deu_notas: data.deu_notas ?? null,
            deu_estado: "activa",
            deu_fecha_pagada: null,
        });
        const saved = await this.repo.save(entity);
        return saved.deu_id;
    }

    async update(id: number, usuarioId: number, changes: CambiosDeuda): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { deu_id: id, deu_usuario_id: usuarioId } });
        if (!existing) return false;
        Object.assign(existing, changes);
        await this.repo.save(existing);
        return true;
    }

    async cancelar(id: number, usuarioId: number): Promise<boolean> {
        const existing = await this.repo.findOne({ where: { deu_id: id, deu_usuario_id: usuarioId } });
        if (!existing) return false;
        existing.deu_estado = 'cancelada';
        await this.repo.save(existing);
        return true;
    }

    async findById(id: number, usuarioId: number): Promise<DeudaConEstado | null> {
        const rows = await AppDataSource.query<DeudaConEstado[]>(
            `SELECT d.deu_id, d.deu_usuario_id, d.deu_direccion, d.deu_contraparte, d.deu_tipo,
                    d.deu_monto_inicial, d.deu_tasa_interes_ea, d.deu_cuota_mensual, d.deu_dia_pago,
                    d.deu_fecha_inicio::text AS deu_fecha_inicio,
                    d.deu_fecha_vencimiento::text AS deu_fecha_vencimiento,
                    d.deu_notas, d.deu_fecha_pagada,
                    v.estado, v.total_pagado, v.total_intereses, v.saldo_pendiente
             FROM finzly.vista_estado_deudas v
             JOIN finzly.deudas d ON d.deu_id = v.deu_id
             WHERE v.deu_id = $1 AND v.usuario_id = $2`,
            [id, usuarioId]
        );
        return rows[0] ?? null;
    }

    async findRaw(id: number, usuarioId: number): Promise<Deuda | null> {
        const entity = await this.repo.findOne({ where: { deu_id: id, deu_usuario_id: usuarioId } });
        return entity ? this.toDomain(entity) : null;
    }

    async findAll(usuarioId: number, estado?: EstadoDeuda): Promise<DeudaConEstado[]> {
        const params: any[] = [usuarioId];
        let estadoFilter = '';
        if (estado) {
            params.push(estado);
            estadoFilter = `AND v.estado = $2`;
        }
        return AppDataSource.query<DeudaConEstado[]>(
            `SELECT d.deu_id, d.deu_usuario_id, d.deu_direccion, d.deu_contraparte, d.deu_tipo,
                    d.deu_monto_inicial, d.deu_tasa_interes_ea, d.deu_cuota_mensual, d.deu_dia_pago,
                    d.deu_fecha_inicio::text AS deu_fecha_inicio,
                    d.deu_fecha_vencimiento::text AS deu_fecha_vencimiento,
                    d.deu_notas, d.deu_fecha_pagada,
                    v.estado, v.total_pagado, v.total_intereses, v.saldo_pendiente
             FROM finzly.vista_estado_deudas v
             JOIN finzly.deudas d ON d.deu_id = v.deu_id
             WHERE v.usuario_id = $1 ${estadoFilter}
             ORDER BY d.deu_id ASC`,
            params
        );
    }

    async pagar(data: NuevoPagoDeuda): Promise<{ pde_id: number; tra_id: number }> {
        return AppDataSource.transaction(async (manager) => {
            const deuda = await manager.findOne(DeudaEntity, {
                where: { deu_id: data.pde_deuda_id, deu_usuario_id: data.pde_usuario_id }
            });

            const tipoTra = deuda!.deu_direccion === 'debo' ? 'gasto' : 'ingreso';

            const [traResult] = await manager.query(
                `INSERT INTO finzly.transacciones
                    (tra_usuario_id, tra_tipo, tra_cuenta_id, tra_categoria_id,
                     tra_monto, tra_descripcion, tra_fecha)
                 VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::date, current_date))
                 RETURNING tra_id`,
                [data.pde_usuario_id, tipoTra, data.pde_cuenta_id, data.pde_categoria_id,
                 data.pde_monto, data.pde_descripcion, data.pde_fecha ?? null]
            );
            const traId: number = traResult.tra_id;

            const [pdeResult] = await manager.query(
                `INSERT INTO finzly.pagos_deuda
                    (pde_deuda_id, pde_usuario_id, pde_monto, pde_monto_interes,
                     pde_fecha, pde_nota, pde_transaccion_id)
                 VALUES ($1, $2, $3, $4, COALESCE($5::date, current_date), $6, $7)
                 RETURNING pde_id`,
                [data.pde_deuda_id, data.pde_usuario_id, data.pde_monto,
                 data.pde_monto_interes ?? "0", data.pde_fecha ?? null,
                 data.pde_nota ?? null, traId]
            );
            const pdeId: number = pdeResult.pde_id;

            const [saldoRow] = await manager.query(
                `SELECT GREATEST(d.deu_monto_inicial - COALESCE(SUM(p.pde_monto - p.pde_monto_interes), 0), 0) AS saldo
                 FROM finzly.deudas d
                 LEFT JOIN finzly.pagos_deuda p ON p.pde_deuda_id = d.deu_id
                 WHERE d.deu_id = $1
                 GROUP BY d.deu_id, d.deu_monto_inicial`,
                [data.pde_deuda_id]
            );

            if (parseFloat(saldoRow.saldo) <= 0) {
                await manager.query(
                    `UPDATE finzly.deudas SET deu_estado = 'pagada', deu_fecha_pagada = now()
                     WHERE deu_id = $1`,
                    [data.pde_deuda_id]
                );
            }

            return { pde_id: pdeId, tra_id: traId };
        });
    }

    async getPagos(deudaId: number, usuarioId: number): Promise<PagoDeuda[]> {
        const pagoRepo = AppDataSource.getRepository(PagoDeudaEntity);
        const entities = await pagoRepo.find({
            where: { pde_deuda_id: deudaId, pde_usuario_id: usuarioId },
            order: { pde_fecha: "DESC", pde_id: "DESC" },
        });
        return entities.map(e => ({
            pde_id: e.pde_id,
            pde_deuda_id: e.pde_deuda_id,
            pde_usuario_id: e.pde_usuario_id,
            pde_monto: e.pde_monto,
            pde_monto_interes: e.pde_monto_interes,
            pde_fecha: e.pde_fecha,
            pde_nota: e.pde_nota,
            pde_transaccion_id: e.pde_transaccion_id,
        }));
    }

    async getSaldoPendiente(deudaId: number, usuarioId: number): Promise<string> {
        const rows = await AppDataSource.query<{ saldo_pendiente: string }[]>(
            `SELECT saldo_pendiente::text FROM finzly.vista_estado_deudas
             WHERE deu_id = $1 AND usuario_id = $2`,
            [deudaId, usuarioId]
        );
        return rows[0]?.saldo_pendiente ?? '0';
    }
}
