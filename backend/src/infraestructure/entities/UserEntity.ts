import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({name:"usuarios", schema: "finzly"})
export class UserEntity{
    @PrimaryGeneratedColumn()
    usu_id!:number;

    @Column({type: "varchar", length:255})
    usu_nombre!:string;
    @Column({type: "varchar", length:255, unique:true})
    usu_email!:string;
    @Column({type: "varchar", length:255})
    usu_password!:string;
    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    usu_fecha_registro!:Date;
    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    usu_ultimo_acceso!:Date;
    @Column({type: "int", default:1})
    usu_activo!:number;

    @Column({type: "decimal", precision:12, scale:2, default:0.00})
    usu_saldo_actual!:number;
    @Column({type: "decimal", precision:12, scale:2, default:0.00})
    usu_total_ingresos!:number;
    @Column({type: "decimal", precision:12, scale:2, default:0.00})
    usu_total_gastos!:number;
    @Column({type: "decimal", precision:12, scale:2, default:0.00})
    usu_total_deudas!:number;

}