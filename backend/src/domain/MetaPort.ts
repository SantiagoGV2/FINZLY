import { AporteMeta, EstadoMeta, Meta, MetaConProgreso, TipoAporte } from "./Meta";

export interface NuevaMeta {
    met_usuario_id: number;
    met_nombre: string;
    met_descripcion?: string | null;
    met_monto_objetivo: string;
    met_cuenta_id?: number | null;
    met_color?: string;
    met_icono?: string;
    met_imagen_url?: string | null;
    met_fecha_inicio?: string;
    met_fecha_objetivo?: string | null;
    met_prioridad?: number;
}

export interface CambiosMeta {
    met_nombre?: string;
    met_descripcion?: string | null;
    met_monto_objetivo?: string;
    met_cuenta_id?: number | null;
    met_color?: string;
    met_icono?: string;
    met_imagen_url?: string | null;
    met_fecha_objetivo?: string | null;
    met_estado?: Exclude<EstadoMeta, 'completada'>;
    met_prioridad?: number;
}

export interface NuevoAporte {
    apm_meta_id: number;
    apm_usuario_id: number;
    apm_tipo: TipoAporte;
    apm_monto: string;
    apm_fecha?: string;
    apm_nota?: string | null;
    apm_transaccion_id?: number | null;
}

export interface MetaPort {
    create(data: NuevaMeta): Promise<number>;
    update(id: number, usuarioId: number, changes: CambiosMeta): Promise<boolean>;
    completar(id: number, usuarioId: number): Promise<boolean>;
    findById(id: number, usuarioId: number): Promise<MetaConProgreso | null>;
    findRaw(id: number, usuarioId: number): Promise<Meta | null>;
    findAll(usuarioId: number, estado?: EstadoMeta): Promise<MetaConProgreso[]>;
    addAporte(data: NuevoAporte): Promise<number>;
    getAportes(metaId: number, usuarioId: number): Promise<AporteMeta[]>;
    getMontoAhorrado(metaId: number, usuarioId: number): Promise<string>;
}
