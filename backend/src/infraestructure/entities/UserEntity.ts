import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "usuarios", schema: "finzly" })
export class UserEntity {
    @PrimaryGeneratedColumn({ name: "usu_id" })
    usu_id!: number;

    @Column({ name: "usu_nombre", type: "varchar", length: 100 })
    usu_nombre!: string;

    @Column({ name: "usu_email", type: "varchar", length: 255, unique: true })
    usu_email!: string;

    @Column({ name: "usu_password_hash", type: "varchar", length: 255 })
    usu_password_hash!: string;

    @Column({ name: "usu_moneda", type: "char", length: 3, default: "COP" })
    usu_moneda!: string;

    @Column({ name: "usu_zona_horaria", type: "varchar", length: 50, default: "America/Bogota" })
    usu_zona_horaria!: string;

    @Column({ name: "usu_activo", type: "boolean", default: true })
    usu_activo!: boolean;

    @Column({ name: "usu_ultimo_acceso", type: "timestamptz", nullable: true })
    usu_ultimo_acceso!: Date | null;

    @Column({ name: "usu_creado_en", type: "timestamptz", default: () => "now()" })
    usu_creado_en!: Date;

    @Column({ name: "usu_actualizado_en", type: "timestamptz", default: () => "now()" })
    usu_actualizado_en!: Date;
}
