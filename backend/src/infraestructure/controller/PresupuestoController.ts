import { Request, Response } from "express";
import { PresupuestoApplication } from "../../application/PresupuestoApplication";
import { CreatePresupuestoDto, UpdatePresupuestoDto } from "../dtos/Presupuestos/presupuesto.dto";

const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;
const MES_REGEX = /^\d{4}-\d{2}$/;

function validarMontoPositivo(monto: string, nombre: string): string | null {
    if (!MONTO_REGEX.test(monto)) return `${nombre} inválido (ej. '500000')`;
    if (Number(monto) <= 0) return `${nombre} debe ser mayor a cero`;
    return null;
}

const DOMAIN_ERRORS = ["Presupuesto no encontrado", "Mes inválido (YYYY-MM)"];

export class PresupuestoController {
    constructor(private app: PresupuestoApplication) {}

    async create(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { pre_categoria_id, pre_mes, pre_monto_limite, pre_alerta_porcentaje }: CreatePresupuestoDto = req.body;

        if (!pre_categoria_id)
            return res.status(400).json({ error: { code: "VALIDATION", message: "categoria_id requerido" } });
        if (!pre_mes || !MES_REGEX.test(pre_mes))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Mes inválido (YYYY-MM)" } });
        const montoErr = validarMontoPositivo(pre_monto_limite, "Monto límite");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (pre_alerta_porcentaje != null && (pre_alerta_porcentaje < 1 || pre_alerta_porcentaje > 100))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Porcentaje de alerta debe ser entre 1 y 100" } });

        try {
            const id = await this.app.create(usuarioId, { pre_categoria_id, pre_mes, pre_monto_limite, pre_alerta_porcentaje });
            return res.status(201).json({ pre_id: id });
        } catch (error: any) {
            if (error.code === '23505')
                return res.status(409).json({ error: { code: "CONFLICT", message: "Ya existe un presupuesto para esa categoría en ese mes" } });
            if (error.code === '23503')
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: "Categoría no encontrada o no es de tipo gasto" } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const preId = parseInt(req.params.id);
        if (isNaN(preId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { pre_monto_limite, pre_alerta_porcentaje }: UpdatePresupuestoDto = req.body;

        if (pre_monto_limite) {
            const err = validarMontoPositivo(pre_monto_limite, "Monto límite");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (pre_alerta_porcentaje != null && (pre_alerta_porcentaje < 1 || pre_alerta_porcentaje > 100))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Porcentaje de alerta debe ser entre 1 y 100" } });

        try {
            const ok = await this.app.update(preId, usuarioId, { pre_monto_limite, pre_alerta_porcentaje });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Presupuesto no encontrado" } });
            return res.status(200).json({ message: "Presupuesto actualizado" });
        } catch (error: any) {
            if (error.message === "Presupuesto no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const preId = parseInt(req.params.id);
        if (isNaN(preId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.delete(preId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Presupuesto no encontrado" } });
            return res.status(200).json({ message: "Presupuesto eliminado" });
        } catch (error: any) {
            if (error.message === "Presupuesto no encontrado")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const preId = parseInt(req.params.id);
        if (isNaN(preId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        const pre = await this.app.findById(preId, req.user.usuario_id);
        if (!pre) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Presupuesto no encontrado" } });
        return res.status(200).json(pre);
    }

    async findByMes(req: Request, res: Response): Promise<Response> {
        const { mes } = req.query;
        if (mes && !MES_REGEX.test(mes as string))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Mes inválido (YYYY-MM)" } });
        try {
            const presupuestos = await this.app.findByMes(req.user.usuario_id, mes as string | undefined);
            return res.status(200).json(presupuestos);
        } catch (error: any) {
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(400).json({ error: { code: "VALIDATION", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async copiarMesAnterior(req: Request, res: Response): Promise<Response> {
        const { mes } = req.body;
        if (mes && !MES_REGEX.test(mes))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Mes inválido (YYYY-MM)" } });
        try {
            const copiados = await this.app.copiarMesAnterior(req.user.usuario_id, mes);
            return res.status(200).json({ copiados, message: `${copiados} presupuesto(s) copiado(s)` });
        } catch (error: any) {
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(400).json({ error: { code: "VALIDATION", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }
}
