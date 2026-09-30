import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { DireccionDeuda, EstadoDeudaGuardado, TipoDeuda } from "../../domain/Deuda";

@Entity({ name: "deudas", schema: "finzly" })
export class DeudaEntity {
    @PrimaryGeneratedColumn({ name: "deu_id" })
    deu_id!: number;

    @Index()
    @Column({ name: "deu_usuario_id", type: "int" })
    deu_usuario_id!: number;

    @Column({ name: "deu_direccion", type: "varchar", length: 10, default: "debo" })
    deu_direccion!: DireccionDeuda;

    @Column({ name: "deu_contraparte", type: "varchar", length: 100 })
    deu_contraparte!: string;

    @Column({ name: "deu_tipo", type: "varchar", length: 20, default: "personal" })
    deu_tipo!: TipoDeuda;

    @Column({ name: "deu_monto_inicial", type: "numeric", precision: 14, scale: 2 })
    deu_monto_inicial!: string;

    @Column({ name: "deu_tasa_interes_ea", type: "numeric", precision: 6, scale: 3, default: 0 })
    deu_tasa_interes_ea!: string;

    @Column({ name: "deu_cuota_mensual", type: "numeric", precision: 14, scale: 2, nullable: true, default: null })
    deu_cuota_mensual!: string | null;

    @Column({ name: "deu_dia_pago", type: "smallint", nullable: true, default: null })
    deu_dia_pago!: number | null;

    @Column({ name: "deu_fecha_inicio", type: "date", default: () => "current_date" })
    deu_fecha_inicio!: string;

    @Column({ name: "deu_fecha_vencimiento", type: "date", nullable: true, default: null })
    deu_fecha_vencimiento!: string | null;

    @Column({ name: "deu_estado", type: "varchar", length: 10, default: "activa" })
    deu_estado!: EstadoDeudaGuardado;

    @Column({ name: "deu_notas", type: "text", nullable: true, default: null })
    deu_notas!: string | null;

    @Column({ name: "deu_fecha_pagada", type: "timestamptz", nullable: true, default: null })
    deu_fecha_pagada!: Date | null;

    @Column({ name: "deu_creado_en", type: "timestamptz", default: () => "now()" })
    deu_creado_en!: Date;

    @Column({ name: "deu_actualizado_en", type: "timestamptz", default: () => "now()" })
    deu_actualizado_en!: Date;
}
