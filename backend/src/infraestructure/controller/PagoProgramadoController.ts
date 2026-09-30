import { Request, Response } from "express";
import { PagoProgramadoApplication } from "../../application/PagoProgramadoApplication";
import { CreatePagoProgramadoDto, UpdatePagoProgramadoDto } from "../dtos/PagosProgramados/pago_programado.dto";
import { FrecuenciaPago, TipoPago } from "../../domain/PagoProgramado";

const TIPOS: TipoPago[] = ['ingreso', 'gasto'];
const FRECUENCIAS: FrecuenciaPago[] = ['diaria', 'semanal', 'quincenal', 'mensual', 'bimestral', 'trimestral', 'semestral', 'anual'];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

function validarMontoPositivo(monto: string, nombre: string): string | null {
    if (!MONTO_REGEX.test(monto)) return `${nombre} inválido (ej. '15000')`;
    if (Number(monto) <= 0) return `${nombre} debe ser mayor a cero`;
    return null;
}

const DOMAIN_ERRORS = [
    "Pago programado no encontrado",
    "El pago programado está inactivo",
];

export class PagoProgramadoController {
    constructor(private app: PagoProgramadoApplication) {}

    async create(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { pap_cuenta_id, pap_categoria_id, pap_tipo, pap_nombre, pap_monto, pap_frecuencia, pap_fecha_inicio, pap_fecha_fin, pap_proxima_fecha, pap_dias_recordatorio, pap_registro_automatico }: CreatePagoProgramadoDto = req.body;

        if (!pap_cuenta_id) return res.status(400).json({ error: { code: "VALIDATION", message: "cuenta_id requerido" } });
        if (!pap_categoria_id) return res.status(400).json({ error: { code: "VALIDATION", message: "categoria_id requerido" } });
        if (!pap_tipo || !TIPOS.includes(pap_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo debe ser 'ingreso' o 'gasto'" } });
        if (!pap_nombre?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre requerido" } });
        if (pap_nombre.trim().length > 100)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre máximo 100 caracteres" } });
        const montoErr = validarMontoPositivo(pap_monto, "Monto");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (!pap_frecuencia || !FRECUENCIAS.includes(pap_frecuencia))
            return res.status(400).json({ error: { code: "VALIDATION", message: `Frecuencia inválida. Opciones: ${FRECUENCIAS.join(', ')}` } });
        if (!pap_proxima_fecha || !FECHA_REGEX.test(pap_proxima_fecha))
            return res.status(400).json({ error: { code: "VALIDATION", message: "proxima_fecha inválida (YYYY-MM-DD)" } });
        if (pap_fecha_inicio && !FECHA_REGEX.test(pap_fecha_inicio))
            return res.status(400).json({ error: { code: "VALIDATION", message: "fecha_inicio inválida (YYYY-MM-DD)" } });
        if (pap_fecha_fin && !FECHA_REGEX.test(pap_fecha_fin))
            return res.status(400).json({ error: { code: "VALIDATION", message: "fecha_fin inválida (YYYY-MM-DD)" } });
        if (pap_dias_recordatorio != null && (pap_dias_recordatorio < 0 || pap_dias_recordatorio > 30))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Días de recordatorio debe ser entre 0 y 30" } });

        try {
            const id = await this.app.create(usuarioId, {
                pap_cuenta_id, pap_categoria_id, pap_tipo,
                pap_nombre: pap_nombre.trim(),
                pap_monto, pap_frecuencia, pap_fecha_inicio, pap_fecha_fin,
                pap_proxima_fecha, pap_dias_recordatorio, pap_registro_automatico,
            });
            return res.status(201).json({ pap_id: id });
        } catch (error: any) {
            if (error.code === '23503')
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: "Cuenta o categoría no válida para este usuario" } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const papId = parseInt(req.params.id);
        if (isNaN(papId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { pap_nombre, pap_monto, pap_cuenta_id, pap_categoria_id, pap_fecha_fin, pap_dias_recordatorio, pap_activo }: UpdatePagoProgramadoDto = req.body;

        if (pap_monto) {
            const err = validarMontoPositivo(pap_monto, "Monto");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (pap_fecha_fin && !FECHA_REGEX.test(pap_fecha_fin))
            return res.status(400).json({ error: { code: "VALIDATION", message: "fecha_fin inválida (YYYY-MM-DD)" } });
        if (pap_dias_recordatorio != null && (pap_dias_recordatorio < 0 || pap_dias_recordatorio > 30))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Días de recordatorio debe ser entre 0 y 30" } });

        try {
            const ok = await this.app.update(papId, usuarioId, { pap_nombre: pap_nombre?.trim(), pap_monto, pap_cuenta_id, pap_categoria_id, pap_fecha_fin, pap_dias_recordatorio, pap_activo });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Pago programado no encontrado" } });
            return res.status(200).json({ message: "Pago programado actualizado" });
        } catch (error: any) {
            if (error.message === "Pago programado no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const papId = parseInt(req.params.id);
        if (isNaN(papId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.delete(papId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Pago programado no encontrado" } });
            return res.status(200).json({ message: "Pago programado eliminado" });
        } catch (error: any) {
            if (error.message === "Pago programado no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const papId = parseInt(req.params.id);
        if (isNaN(papId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        const pago = await this.app.findById(papId, req.user.usuario_id);
        if (!pago) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Pago programado no encontrado" } });
        return res.status(200).json(pago);
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        const soloActivos = req.query.todos !== 'true';
        const pagos = await this.app.findAll(req.user.usuario_id, soloActivos);
        return res.status(200).json(pagos);
    }

    async registrarAhora(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const papId = parseInt(req.params.id);
        if (isNaN(papId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const result = await this.app.registrarAhora(papId, usuarioId);
            return res.status(201).json(result);
        } catch (error: any) {
            if (error.message === "Pago programado no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }
}
