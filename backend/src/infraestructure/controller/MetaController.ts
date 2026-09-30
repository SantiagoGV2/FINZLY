import { Request, Response } from "express";
import { MetaApplication } from "../../application/MetaApplication";
import { CreateAporteDto, CreateMetaDto, UpdateMetaDto } from "../dtos/Metas/meta.dto";

const COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;
const ESTADOS_EDITABLES = ['en_progreso', 'pausada', 'cancelada'];
const TIPOS_APORTE = ['aporte', 'retiro'];

function validarMontoPositivo(monto: string, nombre: string): string | null {
    if (!MONTO_REGEX.test(monto)) return `${nombre} inválido (ej. '15000' o '15000.50')`;
    if (Number(monto) <= 0) return `${nombre} debe ser mayor a cero`;
    return null;
}

const DOMAIN_ERRORS = [
    "Meta no encontrada",
    "No se puede modificar una meta completada o cancelada",
    "La meta ya está completada",
    "No se puede completar una meta cancelada",
    "No se puede registrar movimientos en una meta completada o cancelada",
    "No se puede retirar más de lo ahorrado",
    "Estado inválido",
];

export class MetaController {
    constructor(private app: MetaApplication) {}

    async create(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { met_nombre, met_descripcion, met_monto_objetivo, met_cuenta_id, met_color, met_icono, met_imagen_url, met_fecha_inicio, met_fecha_objetivo, met_prioridad }: CreateMetaDto = req.body;

        if (!met_nombre?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre requerido" } });
        if (met_nombre.trim().length > 100)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre máximo 100 caracteres" } });
        const montoErr = validarMontoPositivo(met_monto_objetivo, "Monto objetivo");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (met_color && !COLOR_REGEX.test(met_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido (ej. #RRGGBB)" } });
        if (met_icono && met_icono.length > 50)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Icono máximo 50 caracteres" } });
        if (met_fecha_inicio && !FECHA_REGEX.test(met_fecha_inicio))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inicio inválida (YYYY-MM-DD)" } });
        if (met_fecha_objetivo && !FECHA_REGEX.test(met_fecha_objetivo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha objetivo inválida (YYYY-MM-DD)" } });
        if (met_prioridad != null && (met_prioridad < 1 || met_prioridad > 5))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Prioridad debe ser entre 1 y 5" } });
        if (met_imagen_url != null && !/^https?:\/\/.{1,490}$/.test(met_imagen_url))
            return res.status(400).json({ error: { code: "VALIDATION", message: "URL de imagen inválida" } });

        try {
            const id = await this.app.create(usuarioId, {
                met_nombre: met_nombre.trim(),
                met_descripcion,
                met_monto_objetivo,
                met_cuenta_id,
                met_color,
                met_icono,
                met_imagen_url,
                met_fecha_inicio,
                met_fecha_objetivo,
                met_prioridad,
            });
            return res.status(201).json({ met_id: id });
        } catch {
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const metaId = parseInt(req.params.id);
        if (isNaN(metaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { met_nombre, met_descripcion, met_monto_objetivo, met_cuenta_id, met_color, met_icono, met_imagen_url, met_fecha_objetivo, met_estado, met_prioridad }: UpdateMetaDto = req.body;

        if (met_nombre != null && !met_nombre.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nombre no puede estar vacío" } });
        if (met_monto_objetivo) {
            const err = validarMontoPositivo(met_monto_objetivo, "Monto objetivo");
            if (err) return res.status(400).json({ error: { code: "VALIDATION", message: err } });
        }
        if (met_color && !COLOR_REGEX.test(met_color))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Color inválido" } });
        if (met_fecha_objetivo && !FECHA_REGEX.test(met_fecha_objetivo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha objetivo inválida (YYYY-MM-DD)" } });
        if (met_estado && !ESTADOS_EDITABLES.includes(met_estado))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Estado inválido. Para completar usa PATCH /metas/:id/completar" } });
        if (met_prioridad != null && (met_prioridad < 1 || met_prioridad > 5))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Prioridad debe ser entre 1 y 5" } });

        try {
            const ok = await this.app.update(metaId, usuarioId, {
                met_nombre: met_nombre?.trim(),
                met_descripcion,
                met_monto_objetivo,
                met_cuenta_id,
                met_color,
                met_icono,
                met_imagen_url,
                met_fecha_objetivo,
                met_estado: met_estado as any,
                met_prioridad,
            });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Meta no encontrada" } });
            return res.status(200).json({ message: "Meta actualizada" });
        } catch (error: any) {
            if (error.message === "Meta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async completar(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const metaId = parseInt(req.params.id);
        if (isNaN(metaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.completar(metaId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Meta no encontrada" } });
            return res.status(200).json({ message: "Meta completada" });
        } catch (error: any) {
            if (error.message === "Meta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const metaId = parseInt(req.params.id);
        if (isNaN(metaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        const meta = await this.app.findById(metaId, req.user.usuario_id);
        if (!meta) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Meta no encontrada" } });
        return res.status(200).json(meta);
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        const { estado } = req.query;
        try {
            const metas = await this.app.findAll(req.user.usuario_id, estado as string | undefined);
            return res.status(200).json(metas);
        } catch (error: any) {
            if (error.message === "Estado inválido")
                return res.status(400).json({ error: { code: "VALIDATION", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async addAporte(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const metaId = parseInt(req.params.id);
        if (isNaN(metaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { tipo, monto, fecha, nota }: CreateAporteDto = req.body;

        if (!tipo || !TIPOS_APORTE.includes(tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo debe ser 'aporte' o 'retiro'" } });
        const montoErr = validarMontoPositivo(monto, "Monto");
        if (montoErr) return res.status(400).json({ error: { code: "VALIDATION", message: montoErr } });
        if (fecha && !FECHA_REGEX.test(fecha))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inválida (YYYY-MM-DD)" } });
        if (nota && nota.length > 255)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Nota máximo 255 caracteres" } });

        try {
            const id = await this.app.addAporte(usuarioId, metaId, { apm_tipo: tipo, apm_monto: monto, apm_fecha: fecha, apm_nota: nota });
            return res.status(201).json({ apm_id: id });
        } catch (error: any) {
            if (error.message === "Meta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            if (DOMAIN_ERRORS.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async getAportes(req: Request, res: Response): Promise<Response> {
        const metaId = parseInt(req.params.id);
        if (isNaN(metaId))
            return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });
        try {
            const aportes = await this.app.getAportes(metaId, req.user.usuario_id);
            return res.status(200).json(aportes);
        } catch (error: any) {
            if (error.message === "Meta no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }
}
