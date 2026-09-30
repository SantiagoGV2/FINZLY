import { Request, Response } from "express";
import { TransactionApplication } from "../../application/TransactionApplication";
import { CreateTransactionDto, UpdateTransactionDto } from "../dtos/Transactions/transaction.dto";
import { AuthRequest } from "../web/authMiddleware";
import { TipoTransaccion } from "../../domain/Transaction";

const TIPOS_VALIDOS: TipoTransaccion[] = ["ingreso", "gasto", "transferencia"];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTO_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

function validarMonto(monto: string): string | null {
    if (!monto || !MONTO_REGEX.test(monto)) return "Monto inválido (ej. '15000' o '15000.50')";
    if (parseFloat(monto) <= 0) return "El monto debe ser mayor a cero";
    return null;
}

export class TransactionController {
    constructor(private app: TransactionApplication) {}

    async createTransaction(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const { tipo, cuenta_id, cuenta_destino_id, categoria_id, monto, descripcion, notas, fecha }: CreateTransactionDto = req.body;

        if (!tipo || !TIPOS_VALIDOS.includes(tipo))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo debe ser 'ingreso', 'gasto' o 'transferencia'" } });
        if (!cuenta_id)
            return res.status(400).json({ error: { code: "VALIDATION", message: "cuenta_id requerido" } });
        const montoError = validarMonto(monto);
        if (montoError) return res.status(400).json({ error: { code: "VALIDATION", message: montoError } });
        if (!descripcion?.trim())
            return res.status(400).json({ error: { code: "VALIDATION", message: "Descripción requerida" } });
        if (descripcion.trim().length > 255)
            return res.status(400).json({ error: { code: "VALIDATION", message: "Descripción máximo 255 caracteres" } });
        if (fecha && !FECHA_REGEX.test(fecha))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inválida (YYYY-MM-DD)" } });

        try {
            const id = await this.app.createTransaction(usuarioId, {
                tipo,
                cuenta_id,
                cuenta_destino_id,
                categoria_id,
                monto,
                descripcion: descripcion.trim(),
                notas,
                fecha: fecha ?? new Date().toISOString().slice(0, 10),
            });
            return res.status(201).json({ tra_id: id });
        } catch (error: any) {
            const domainErrors = [
                "Transferencia requiere cuenta destino",
                "La cuenta destino debe ser diferente a la cuenta origen",
                "Las transferencias no llevan categoría",
                "Ingreso y gasto requieren categoría",
                "Solo las transferencias tienen cuenta destino",
            ];
            if (domainErrors.includes(error.message))
                return res.status(422).json({ error: { code: "BUSINESS_RULE", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async updateTransaction(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const traId = parseInt(req.params.id);
        if (isNaN(traId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const { descripcion, notas, fecha, monto }: UpdateTransactionDto = req.body;

        if (monto) {
            const montoError = validarMonto(monto);
            if (montoError) return res.status(400).json({ error: { code: "VALIDATION", message: montoError } });
        }
        if (fecha && !FECHA_REGEX.test(fecha))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha inválida (YYYY-MM-DD)" } });

        try {
            const ok = await this.app.updateTransaction(traId, usuarioId, {
                tra_descripcion: descripcion,
                tra_notas: notas,
                tra_fecha: fecha,
                tra_monto: monto,
            });
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Transacción no encontrada" } });
            return res.status(200).json({ message: "Transacción actualizada" });
        } catch (error: any) {
            if (error.message === "Transacción no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async deleteTransaction(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const traId = parseInt(req.params.id);
        if (isNaN(traId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        try {
            const ok = await this.app.deleteTransaction(traId, usuarioId);
            if (!ok) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Transacción no encontrada" } });
            return res.status(200).json({ message: "Transacción eliminada" });
        } catch (error: any) {
            if (error.message === "Transacción no encontrada")
                return res.status(404).json({ error: { code: "NOT_FOUND", message: error.message } });
            return res.status(500).json({ error: { code: "INTERNAL", message: "Error en el servidor" } });
        }
    }

    async getTransactionById(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const traId = parseInt(req.params.id);
        if (isNaN(traId)) return res.status(400).json({ error: { code: "VALIDATION", message: "ID inválido" } });

        const transaction = await this.app.getTransactionById(traId, usuarioId);
        if (!transaction) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Transacción no encontrada" } });
        return res.status(200).json(transaction);
    }

    async getTransactions(req: Request, res: Response): Promise<Response> {
        const usuarioId = (req as AuthRequest).user.usuario_id;
        const { desde, hasta, tipo, cuenta_id, categoria_id, limite, offset } = req.query;

        if (tipo && !TIPOS_VALIDOS.includes(tipo as TipoTransaccion))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Tipo inválido" } });
        if (desde && !FECHA_REGEX.test(desde as string))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha 'desde' inválida (YYYY-MM-DD)" } });
        if (hasta && !FECHA_REGEX.test(hasta as string))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Fecha 'hasta' inválida (YYYY-MM-DD)" } });

        const limiteNum = limite ? Math.min(Math.max(1, parseInt(limite as string)), 100) : 50;

        const transactions = await this.app.getTransactions(usuarioId, {
            desde: desde as string | undefined,
            hasta: hasta as string | undefined,
            tipo: tipo as TipoTransaccion | undefined,
            cuenta_id: cuenta_id ? parseInt(cuenta_id as string) : undefined,
            categoria_id: categoria_id ? parseInt(categoria_id as string) : undefined,
            limite: limiteNum,
            offset: offset ? parseInt(offset as string) : undefined,
        });
        return res.status(200).json(transactions);
    }
}
