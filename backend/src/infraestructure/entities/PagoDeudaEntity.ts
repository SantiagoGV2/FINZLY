import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "pagos_deuda", schema: "finzly" })
export class PagoDeudaEntity {
    @PrimaryGeneratedColumn({ name: "pde_id" })
    pde_id!: number;

    @Index()
    @Column({ name: "pde_deuda_id", type: "int" })
    pde_deuda_id!: number;

    @Column({ name: "pde_usuario_id", type: "int" })
    pde_usuario_id!: number;

    @Column({ name: "pde_monto", type: "numeric", precision: 14, scale: 2 })
    pde_monto!: string;

    @Column({ name: "pde_monto_interes", type: "numeric", precision: 14, scale: 2, default: 0 })
    pde_monto_interes!: string;

    @Column({ name: "pde_fecha", type: "date", default: () => "current_date" })
    pde_fecha!: string;

    @Column({ name: "pde_nota", type: "varchar", length: 255, nullable: true, default: null })
    pde_nota!: string | null;

    @Column({ name: "pde_transaccion_id", type: "int", nullable: true, default: null })
    pde_transaccion_id!: number | null;

    @Column({ name: "pde_creado_en", type: "timestamptz", default: () => "now()" })
    pde_creado_en!: Date;
}
