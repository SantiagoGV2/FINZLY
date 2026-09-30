import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "presupuestos", schema: "finzly" })
export class PresupuestoEntity {
    @PrimaryGeneratedColumn({ name: "pre_id" })
    pre_id!: number;

    @Index()
    @Column({ name: "pre_usuario_id", type: "int" })
    pre_usuario_id!: number;

    @Column({ name: "pre_categoria_id", type: "int" })
    pre_categoria_id!: number;

    @Column({ name: "pre_tipo", type: "varchar", length: 10, default: "gasto" })
    pre_tipo!: string;

    @Column({ name: "pre_mes", type: "date" })
    pre_mes!: string;

    @Column({ name: "pre_monto_limite", type: "numeric", precision: 14, scale: 2 })
    pre_monto_limite!: string;

    @Column({ name: "pre_alerta_porcentaje", type: "smallint", default: 80 })
    pre_alerta_porcentaje!: number;

    @Column({ name: "pre_creado_en", type: "timestamptz", default: () => "now()" })
    pre_creado_en!: Date;

    @Column({ name: "pre_actualizado_en", type: "timestamptz", default: () => "now()" })
    pre_actualizado_en!: Date;
}
