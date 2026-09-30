import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { TipoAporte } from "../../domain/Meta";

@Entity({ name: "aportes_metas", schema: "finzly" })
export class AporteMetaEntity {
    @PrimaryGeneratedColumn({ name: "apm_id" })
    apm_id!: number;

    @Index()
    @Column({ name: "apm_meta_id", type: "int" })
    apm_meta_id!: number;

    @Column({ name: "apm_usuario_id", type: "int" })
    apm_usuario_id!: number;

    @Column({ name: "apm_tipo", type: "varchar", length: 10, default: "aporte" })
    apm_tipo!: TipoAporte;

    @Column({ name: "apm_monto", type: "numeric", precision: 14, scale: 2 })
    apm_monto!: string;

    @Column({ name: "apm_fecha", type: "date", default: () => "current_date" })
    apm_fecha!: string;

    @Column({ name: "apm_nota", type: "varchar", length: 255, nullable: true, default: null })
    apm_nota!: string | null;

    @Column({ name: "apm_transaccion_id", type: "int", nullable: true, default: null })
    apm_transaccion_id!: number | null;

    @Column({ name: "apm_creado_en", type: "timestamptz", default: () => "now()" })
    apm_creado_en!: Date;
}
