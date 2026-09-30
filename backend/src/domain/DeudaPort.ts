import { Deuda, DeudaConEstado, DireccionDeuda, EstadoDeuda, PagoDeuda, TipoDeuda } from "./Deuda";

export interface NuevaDeuda {
    deu_usuario_id: number;
    deu_direccion: DireccionDeuda;
    deu_contraparte: string;
    deu_tipo: TipoDeuda;
    deu_monto_inicial: string;
    deu_tasa_interes_ea?: string;
    deu_cuota_mensual?: string | null;
    deu_dia_pago?: number | null;
    deu_fecha_inicio?: string;
    deu_fecha_vencimiento?: string | null;
    deu_notas?: string | null;
}

export interface CambiosDeuda {
    deu_contraparte?: string;
    deu_tipo?: TipoDeuda;
    deu_cuota_mensual?: string | null;
    deu_dia_pago?: number | null;
    deu_fecha_vencimiento?: string | null;
    deu_notas?: string | null;
    deu_tasa_interes_ea?: string;
}

export interface NuevoPagoDeuda {
    pde_deuda_id: number;
    pde_usuario_id: number;
    pde_monto: string;
    pde_monto_interes?: string;
    pde_fecha?: string;
    pde_nota?: string | null;
    pde_cuenta_id: number;
    pde_categoria_id: number;
    pde_descripcion: string;
}

export interface DeudaPort {
    create(data: NuevaDeuda): Promise<number>;
    update(id: number, usuarioId: number, changes: CambiosDeuda): Promise<boolean>;
    cancelar(id: number, usuarioId: number): Promise<boolean>;
    findById(id: number, usuarioId: number): Promise<DeudaConEstado | null>;
    findRaw(id: number, usuarioId: number): Promise<Deuda | null>;
    findAll(usuarioId: number, estado?: EstadoDeuda): Promise<DeudaConEstado[]>;
    pagar(data: NuevoPagoDeuda): Promise<{ pde_id: number; tra_id: number }>;
    getPagos(deudaId: number, usuarioId: number): Promise<PagoDeuda[]>;
    getSaldoPendiente(deudaId: number, usuarioId: number): Promise<string>;
}
