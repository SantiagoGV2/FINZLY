import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { FrecuenciaPago, TipoPago } from "../../domain/PagoProgramado";

@Entity({ name: "pagos_programados", schema: "finzly" })
export class PagoProgramadoEntity {
    @PrimaryGeneratedColumn({ name: "pap_id" })
    pap_id!: number;

    @Index()
    @Column({ name: "pap_usuario_id", type: "int" })
    pap_usuario_id!: number;

    @Column({ name: "pap_cuenta_id", type: "int" })
    pap_cuenta_id!: number;

    @Column({ name: "pap_categoria_id", type: "int" })
    pap_categoria_id!: number;

    @Column({ name: "pap_tipo", type: "varchar", length: 10 })
    pap_tipo!: TipoPago;

    @Column({ name: "pap_nombre", type: "varchar", length: 100 })
    pap_nombre!: string;

    @Column({ name: "pap_monto", type: "numeric", precision: 14, scale: 2 })
    pap_monto!: string;

    @Column({ name: "pap_frecuencia", type: "varchar", length: 15 })
    pap_frecuencia!: FrecuenciaPago;

    @Column({ name: "pap_fecha_inicio", type: "date", default: () => "current_date" })
    pap_fecha_inicio!: string;

    @Column({ name: "pap_fecha_fin", type: "date", nullable: true, default: null })
    pap_fecha_fin!: string | null;

    @Column({ name: "pap_proxima_fecha", type: "date" })
    pap_proxima_fecha!: string;

    @Column({ name: "pap_dias_recordatorio", type: "smallint", default: 3 })
    pap_dias_recordatorio!: number;

    @Column({ name: "pap_registro_automatico", type: "boolean", default: false })
    pap_registro_automatico!: boolean;

    @Column({ name: "pap_activo", type: "boolean", default: true })
    pap_activo!: boolean;

    @Column({ name: "pap_creado_en", type: "timestamptz", default: () => "now()" })
    pap_creado_en!: Date;

    @Column({ name: "pap_actualizado_en", type: "timestamptz", default: () => "now()" })
    pap_actualizado_en!: Date;
}
