import { Request, Response } from "express";
import { AppDataSource } from "../config/con_data_base";

const MES_REGEX = /^\d{4}-\d{2}$/;

export class EstadisticasController {

    async resumenUsuario(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const rows = await AppDataSource.query(
            `SELECT usuario_id, usu_nombre, usu_moneda, saldo_total, deudas_por_pagar, deudas_por_cobrar
             FROM finzly.vista_resumen_usuario
             WHERE usuario_id = $1`,
            [usuarioId]
        );
        return res.status(200).json(rows[0] ?? null);
    }

    async resumenMensual(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { mes, desde, hasta } = req.query;

        if (mes) {
            if (!MES_REGEX.test(mes as string))
                return res.status(400).json({ error: { code: "VALIDATION", message: "Mes inválido (YYYY-MM)" } });
            const mesDate = `${mes}-01`;
            const rows = await AppDataSource.query(
                `SELECT mes::text, total_ingresos, total_gastos, balance
                 FROM finzly.vista_resumen_mensual
                 WHERE usuario_id = $1 AND mes = $2::date`,
                [usuarioId, mesDate]
            );
            return res.status(200).json(rows[0] ?? { mes, total_ingresos: "0", total_gastos: "0", balance: "0" });
        }

        const params: any[] = [usuarioId];
        let desdeFilter = '';
        let hastaFilter = '';
        if (desde && MES_REGEX.test(desde as string)) {
            params.push(`${desde}-01`);
            desdeFilter = `AND mes >= $${params.length}::date`;
        }
        if (hasta && MES_REGEX.test(hasta as string)) {
            params.push(`${hasta}-01`);
            hastaFilter = `AND mes <= $${params.length}::date`;
        }

        const rows = await AppDataSource.query(
            `SELECT mes::text, total_ingresos, total_gastos, balance
             FROM finzly.vista_resumen_mensual
             WHERE usuario_id = $1 ${desdeFilter} ${hastaFilter}
             ORDER BY mes DESC`,
            params
        );
        return res.status(200).json(rows);
    }

    async ingresosMes(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { mes, desde, hasta } = req.query;

        if (mes) {
            if (!MES_REGEX.test(mes as string))
                return res.status(400).json({ error: { code: "VALIDATION", message: "Mes inválido (YYYY-MM)" } });
            const rows = await AppDataSource.query(
                `SELECT mes::text, total_fijos, total_extras, total, porcentaje_fijos, porcentaje_extras
                 FROM finzly.vista_ingresos_mes
                 WHERE usuario_id = $1 AND mes = $2::date`,
                [usuarioId, `${mes}-01`]
            );
            return res.status(200).json(rows[0] ?? { mes, total_fijos: "0", total_extras: "0", total: "0", porcentaje_fijos: "0", porcentaje_extras: "0" });
        }

        const params: any[] = [usuarioId];
        let desdeFilter = '';
        let hastaFilter = '';
        if (desde && MES_REGEX.test(desde as string)) {
            params.push(`${desde}-01`);
            desdeFilter = `AND mes >= $${params.length}::date`;
        }
        if (hasta && MES_REGEX.test(hasta as string)) {
            params.push(`${hasta}-01`);
            hastaFilter = `AND mes <= $${params.length}::date`;
        }

        const rows = await AppDataSource.query(
            `SELECT mes::text, total_fijos, total_extras, total, porcentaje_fijos, porcentaje_extras
             FROM finzly.vista_ingresos_mes
             WHERE usuario_id = $1 ${desdeFilter} ${hastaFilter}
             ORDER BY mes DESC`,
            params
        );
        return res.status(200).json(rows);
    }

    async categoriasMes(req: Request, res: Response): Promise<Response> {
        const usuarioId = req.user.usuario_id;
        const { mes, tipo } = req.query;

        if (!mes || !MES_REGEX.test(mes as string))
            return res.status(400).json({ error: { code: "VALIDATION", message: "Parámetro mes requerido (YYYY-MM)" } });

        const mesDate = `${mes}-01`;
        const params: any[] = [usuarioId, mesDate];
        let tipoFilter = '';
        if (tipo === 'ingreso' || tipo === 'gasto') {
            params.push(tipo);
            tipoFilter = `AND cat_tipo = $3`;
        }

        const rows = await AppDataSource.query(
            `SELECT mes::text, cat_id, cat_nombre, cat_tipo, cat_color, cat_icono, total, cantidad
             FROM finzly.vista_categorias_mes
             WHERE usuario_id = $1 AND mes = $2::date ${tipoFilter}
             ORDER BY total DESC`,
            params
        );
        return res.status(200).json(rows);
    }
}
