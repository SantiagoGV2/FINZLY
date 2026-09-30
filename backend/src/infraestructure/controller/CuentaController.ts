import { Request, Response } from "express";
import { CuentaApplication } from "../../application/CuentaApplication";
import { CreateCuentaDto, UpdateCuentaDto } from "../dtos/Cuentas/cuenta.dto";
import { TipoCuenta } from "../../domain/Cuenta";

const TIPOS_VALIDOS: TipoCuenta[] = ['efectivo', 'banco', 'ahorro', 'billetera_digital', 'tarjeta_credito', 'inversion'];
const COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

function validarMonto(monto: string, nombre: string): string | null {
    if (!MONTO_REGEX.test(monto)) return `${nombre} inválido (ej. '15000' o '15000.50')`;
    return null;
}

function validarMontoPositivo(monto: string, nombre: string): string | null {
    const err = validarMonto(monto, nombre);
    if (err) return err;
    if (Number(monto) <= 0) return `${nombre} debe ser mayor a cero`;
    return null;
}

const DOMAIN_ERRORS = [
    "El límite de crédito solo aplica para tarjetas de crédito",
    "Cuenta no encontrada",
];

export class CuentaController {
    constructor(private app: CuentaApplication) {}

    async create(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { cue_nombre, cue_tipo, cue_saldo_inicial, cue_limite_credito, cue_color, cue_icono, cue_incluir_en_total }: CreateCuentaDto = req.body;

        if (!cue_nombre?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre requerido" } });
        if (cue_nombre.trim().length > 60)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre máximo 60 caracteres" } });
        if (!cue_tipo || !TIPOS_VALIDOS.includes(cue_tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: `Tipo debe ser uno de: ${TIPOS_VALIDOS.join(', ')}` } });
        if (cue_saldo_inicial != null) {
            const err = validarMonto(String(cue_saldo_inicial), "Saldo inicial");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (cue_limite_credito != null && cue_limite_credito !== '') {
            const err = validarMontoPositivo(String(cue_limite_credito), "Límite de crédito");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (cue_color && !COLOR_REGEX.test(cue_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido (ej. #RRGGBB)" } });
        if (cue_icono && cue_icono.length > 50)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Icono máximo 50 caracteres" } });

        try {
            const id = await this.app.create(usuarioId, {
                cue_nombre: cue_nombre.trim(),
                cue_tipo,
                cue_saldo_inicial: cue_saldo_inicial != null ? String(cue_saldo_inicial) : "0",
                cue_limite_credito: cue_limite_credito != null && cue_limite_credito !== '' ? String(cue_limite_credito) : null,
                cue_color: cue_color ?? "#607D8B",
                cue_icono: cue_icono ?? "account_balance_wallet",
                cue_incluir_en_total: cue_incluir_en_total ?? true,
            });
            return res.status(201).json({ cue_id: id });
        } catch (error: any) {
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const cuentaId = parseInt(req.params.id);
        if (isNaN(cuentaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { cue_nombre, cue_color, cue_icono, cue_incluir_en_total, cue_limite_credito }: UpdateCuentaDto = req.body;

        if (cue_nombre != null && !cue_nombre.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre no puede estar vacío" } });
        if (cue_nombre && cue_nombre.trim().length > 60)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre máximo 60 caracteres" } });
        if (cue_color && !COLOR_REGEX.test(cue_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido (ej. #RRGGBB)" } });
        if (cue_icono && cue_icono.length > 50)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Icono máximo 50 caracteres" } });
        if (cue_limite_credito != null && cue_limite_credito !== '' && cue_limite_credito !== null) {
            const err = validarMontoPositivo(String(cue_limite_credito), "Límite de crédito");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }

        try {
            const ok = await this.app.update(cuentaId, usuarioId, {
                cue_nombre: cue_nombre?.trim(),
                cue_color,
                cue_icono,
                cue_incluir_en_total,
                cue_limite_credito: cue_limite_credito != null && cue_limite_credito !== '' ? String(cue_limite_credito) : cue_limite_credito,
            });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Cuenta no encontrada" } });
            return res.status(200).json({ message: "Cuenta actualizada" });
        } catch (error: any) {
            if (error.message === "Cuenta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async archive(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const cuentaId = parseInt(req.params.id);
        if (isNaN(cuentaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.archive(cuentaId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Cuenta no encontrada" } });
            return res.status(200).json({ message: "Cuenta archivada" });
        } catch (error: any) {
            if (error.message === "Cuenta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const cuentaId = parseInt(req.params.id);
        if (isNaN(cuentaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        const cuenta = await this.app.findById(cuentaId, req.user.usuario_id);
        if (!cuenta) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Cuenta no encontrada" } });
        return res.status(200).json(cuenta);
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        const incluirArchivadas = req.query.archivadas === "true";
        const cuentas = await this.app.findAll(req.user.usuario_id, incluirArchivadas);
        return res.status(200).json(cuentas);
    }
}
