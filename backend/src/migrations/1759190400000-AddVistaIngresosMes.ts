import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVistaIngresosMes1759190400000 implements MigrationInterface {
    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE OR REPLACE VIEW finzly.vista_ingresos_mes AS
            SELECT
                tra_usuario_id                                                                       AS usuario_id,
                date_trunc('month', tra_fecha)::date                                                 AS mes,
                COALESCE(SUM(tra_monto) FILTER (WHERE tra_pago_programado_id IS NOT NULL), 0)       AS total_fijos,
                COALESCE(SUM(tra_monto) FILTER (WHERE tra_pago_programado_id IS NULL),     0)       AS total_extras,
                COALESCE(SUM(tra_monto), 0)                                                          AS total,
                CASE WHEN SUM(tra_monto) > 0
                     THEN ROUND(
                              COALESCE(SUM(tra_monto) FILTER (WHERE tra_pago_programado_id IS NOT NULL), 0)
                              / SUM(tra_monto) * 100, 2)
                     ELSE 0
                END AS porcentaje_fijos,
                CASE WHEN SUM(tra_monto) > 0
                     THEN ROUND(
                              COALESCE(SUM(tra_monto) FILTER (WHERE tra_pago_programado_id IS NULL), 0)
                              / SUM(tra_monto) * 100, 2)
                     ELSE 0
                END AS porcentaje_extras
            FROM finzly.transacciones
            WHERE tra_tipo = 'ingreso'
            GROUP BY tra_usuario_id, date_trunc('month', tra_fecha)
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP VIEW IF EXISTS finzly.vista_ingresos_mes`);
    }
}
