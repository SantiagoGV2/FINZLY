import { Request, Response } from "express";
import { DeudaApplication } from "../../application/DeudaApplication";
import { CreateDeudaDto, PagarDeudaDto, UpdateDeudaDto } from "../dtos/Deudas/deuda.dto";
import { DireccionDeuda, TipoDeuda } from "../../domain/Deuda";

const DIRECCIONES: DireccionDeuda[] = ['debo', 'me_deben'];
const TIPOS: TipoDeuda[] = ['personal', 'tarjeta_credito', 'credito_consumo', 'hipotecario', 'vehiculo', 'educativo', 'otro'];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;
const TASA_REGEX = /^\d{1,3}(\.\d{1,3})?$/;

function validarMontoPositivo(monto: string, nombre: string): string | null {
    if (!MONTO_REGEX.test(monto)) return `${nombre} inválido (ej. '15000.00')`;
    if (Number(monto) <= 0) return `${nombre} debe ser mayor a cero`;
    return null;
}

const DOMAIN_ERRORS = [
    "Deuda no encontrada",
    "No se puede modificar una deuda pagada o cancelada",
    "No se puede cancelar una deuda ya pagada",
    "La deuda ya está cancelada",
    "La deuda ya está pagada",
    "No se puede pagar una deuda cancelada",
    "El pago supera el saldo pendiente de la deuda",
    "El monto de interés no puede superar el monto total del pago",
    "Estado inválido",
];

export class DeudaController {
    constructor(private app: DeudaApplication) {}

    async create(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { deu_direccion, deu_contraparte, deu_tipo, deu_monto_inicial, deu_tasa_interes_ea, deu_cuota_mensual, deu_dia_pago, deu_fecha_inicio, deu_fecha_vencimiento, deu_notas }: CreateDeudaDto = req.body;

        if (!deu_direccion || !DIRECCIONES.includes(deu_direccion))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Dirección debe ser 'debo' o 'me_deben'" } });
        if (!deu_contraparte?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Contraparte requerida" } });
        if (deu_contraparte.trim().length > 100)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Contraparte máximo 100 caracteres" } });
        if (!deu_tipo || !TIPOS.includes(deu_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: `Tipo inválido. Opciones: ${TIPOS.join(', ')}` } });
        const montoErr = validarMontoPositivo(deu_monto_inicial, "Monto inicial");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (deu_tasa_interes_ea != null && !TASA_REGEX.test(String(deu_tasa_interes_ea)))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tasa de interés inválida (ej. '12.5')" } });
        if (deu_cuota_mensual != null) {
            const err = validarMontoPositivo(String(deu_cuota_mensual), "Cuota mensual");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (deu_dia_pago != null && (deu_dia_pago < 1 || deu_dia_pago > 31))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Día de pago debe ser entre 1 y 31" } });
        if (deu_notas != null && deu_notas.length > 500)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Notas máximo 500 caracteres" } });
        if (deu_fecha_inicio && !FECHA_REGEX.test(deu_fecha_inicio))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inicio inválida (YYYY-MM-DD)" } });
        if (deu_fecha_vencimiento && !FECHA_REGEX.test(deu_fecha_vencimiento))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha vencimiento inválida (YYYY-MM-DD)" } });

        try {
            const id = await this.app.create(usuarioId, {
                deu_direccion,
                deu_contraparte: deu_contraparte.trim(),
                deu_tipo,
                deu_monto_inicial,
                deu_tasa_interes_ea: deu_tasa_interes_ea != null ? String(deu_tasa_interes_ea) : undefined,
                deu_cuota_mensual: deu_cuota_mensual != null ? String(deu_cuota_mensual) : null,
                deu_dia_pago,
                deu_fecha_inicio,
                deu_fecha_vencimiento,
                deu_notas,
            });
            return res.status(201).json({ deu_id: id });
        } catch {
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const deudaId = parseInt(req.params.id);
        if (isNaN(deudaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { deu_contraparte, deu_tipo, deu_cuota_mensual, deu_dia_pago, deu_fecha_vencimiento, deu_notas, deu_tasa_interes_ea }: UpdateDeudaDto = req.body;

        if (deu_contraparte != null && !deu_contraparte.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Contraparte no puede estar vacía" } });
        if (deu_tipo && !TIPOS.includes(deu_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo inválido" } });
        if (deu_fecha_vencimiento && !FECHA_REGEX.test(deu_fecha_vencimiento))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha vencimiento inválida (YYYY-MM-DD)" } });

        try {
            const ok = await this.app.update(deudaId, usuarioId, {
                deu_contraparte: deu_contraparte?.trim(),
                deu_tipo,
                deu_cuota_mensual: deu_cuota_mensual != null ? String(deu_cuota_mensual) : deu_cuota_mensual,
                deu_dia_pago,
                deu_fecha_vencimiento,
                deu_notas,
                deu_tasa_interes_ea: deu_tasa_interes_ea != null ? String(deu_tasa_interes_ea) : undefined,
            });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Deuda no encontrada" } });
            return res.status(200).json({ message: "Deuda actualizada" });
        } catch (error: any) {
            if (error.message === "Deuda no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async cancelar(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const deudaId = parseInt(req.params.id);
        if (isNaN(deudaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.cancelar(deudaId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Deuda no encontrada" } });
            return res.status(200).json({ message: "Deuda cancelada" });
        } catch (error: any) {
            if (error.message === "Deuda no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const deudaId = parseInt(req.params.id);
        if (isNaN(deudaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        const deuda = await this.app.findById(deudaId, req.user.usuario_id);
        if (!deuda) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Deuda no encontrada" } });
        return res.status(200).json(deuda);
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        const { estado } = req.query;
        try {
            const deudas = await this.app.findAll(req.user.usuario_id, estado as string | undefined);
            return res.status(200).json(deudas);
        } catch (error: any) {
            if (error.message === "Estado inválido")
                return res.status(400).json({ error: { code: "VALIDATION", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async pagar(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const deudaId = parseInt(req.params.id);
        if (isNaN(deudaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { monto, monto_interes, cuenta_id, categoria_id, descripcion, fecha, nota }: PagarDeudaDto = req.body;

        const montoErr = validarMontoPositivo(monto, "Monto");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (!cuenta_id) return res.status(400).json({ error: { code: "VALIDATION", message: "cuenta_id requerido" } });
        if (!categoria_id) return res.status(400).json({ error: { code: "VALIDATION", message: "categoria_id requerido" } });
        if (!descripcion?.trim()) return res.status(400).json({ error: { code: "VALIDATION", message: "Descripción requerida" } });
        if (fecha && !FECHA_REGEX.test(fecha))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inválida (YYYY-MM-DD)" } });

        try {
            const result = await this.app.pagar(usuarioId, deudaId, {
                pde_monto: monto,
                pde_monto_interes: monto_interes,
                pde_cuenta_id: cuenta_id,
                pde_categoria_id: categoria_id,
                pde_descripcion: descripcion.trim(),
                pde_fecha: fecha,
                pde_nota: nota,
            });
            return res.status(201).json(result);
        } catch (error: any) {
            if (error.message === "Deuda no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async getPagos(req: Request, res: Response): Promise<Response> {
        const deudaId = parseInt(req.params.id);
        if (isNaN(deudaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        try {
            const pagos = await this.app.getPagos(deudaId, req.user.usuario_id);
            return res.status(200).json(pagos);
        } catch (error: any) {
            if (error.message === "Deuda no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }
}
