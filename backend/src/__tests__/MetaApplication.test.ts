import { MetaApplication } from '../application/MetaApplication';
import { MetaPort, NuevaMeta, NuevoAporte, CambiosMeta } from '../domain/MetaPort';
import { AporteMeta, EstadoMeta, Meta, MetaConProgreso, TipoAporte } from '../domain/Meta';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class MetaPortFalso implements MetaPort {
  private metas: Meta[] = [];
  private aportes: AporteMeta[] = [];
  private nextMetaId = 1;
  private nextAporteId = 1;

  async create(data: NuevaMeta): Promise<number> {
    const id = this.nextMetaId++;
    this.metas.push({
      met_id: id,
      met_usuario_id: data.met_usuario_id,
      met_nombre: data.met_nombre,
      met_descripcion: data.met_descripcion ?? null,
      met_monto_objetivo: data.met_monto_objetivo,
      met_cuenta_id: data.met_cuenta_id ?? null,
      met_color: data.met_color ?? '#000000',
      met_icono: data.met_icono ?? 'star',
      met_imagen_url: data.met_imagen_url ?? null,
      met_fecha_inicio: data.met_fecha_inicio ?? '2026-01-01',
      met_fecha_objetivo: data.met_fecha_objetivo ?? null,
      met_estado: 'en_progreso',
      met_prioridad: data.met_prioridad ?? 1,
      met_fecha_completada: null,
    });
    return id;
  }

  async update(id: number, usuarioId: number, changes: CambiosMeta): Promise<boolean> {
    const m = this.metas.find(x => x.met_id === id && x.met_usuario_id === usuarioId);
    if (!m) return false;
    Object.assign(m, changes);
    return true;
  }

  async completar(id: number, usuarioId: number): Promise<boolean> {
    const m = this.metas.find(x => x.met_id === id && x.met_usuario_id === usuarioId);
    if (!m) return false;
    m.met_estado = 'completada';
    m.met_fecha_completada = new Date();
    return true;
  }

  async findById(id: number, usuarioId: number): Promise<MetaConProgreso | null> {
    const m = this.metas.find(x => x.met_id === id && x.met_usuario_id === usuarioId);
    if (!m) return null;
    const ahorrado = await this.getMontoAhorrado(id, usuarioId);
    return { ...m, monto_ahorrado: ahorrado, monto_restante: '0', progreso: '0', objetivo_alcanzado: false, dias_restantes: null };
  }

  async findRaw(id: number, usuarioId: number): Promise<Meta | null> {
    return this.metas.find(x => x.met_id === id && x.met_usuario_id === usuarioId) ?? null;
  }

  async findAll(usuarioId: number, estado?: EstadoMeta): Promise<MetaConProgreso[]> {
    const filtered = this.metas.filter(x => x.met_usuario_id === usuarioId && (!estado || x.met_estado === estado));
    return filtered.map(m => ({ ...m, monto_ahorrado: '0', monto_restante: '0', progreso: '0', objetivo_alcanzado: false, dias_restantes: null }));
  }

  async addAporte(data: NuevoAporte): Promise<number> {
    const id = this.nextAporteId++;
    this.aportes.push({
      apm_id: id,
      apm_meta_id: data.apm_meta_id,
      apm_usuario_id: data.apm_usuario_id,
      apm_tipo: data.apm_tipo,
      apm_monto: data.apm_monto,
      apm_fecha: data.apm_fecha ?? '2026-01-01',
      apm_nota: data.apm_nota ?? null,
      apm_transaccion_id: data.apm_transaccion_id ?? null,
    });
    return id;
  }

  async getAportes(metaId: number, usuarioId: number): Promise<AporteMeta[]> {
    return this.aportes.filter(x => x.apm_meta_id === metaId && x.apm_usuario_id === usuarioId);
  }

  async getMontoAhorrado(metaId: number, usuarioId: number): Promise<string> {
    const aportados = this.aportes
      .filter(x => x.apm_meta_id === metaId && x.apm_usuario_id === usuarioId && x.apm_tipo === 'aporte')
      .reduce((acc, x) => acc + parseFloat(x.apm_monto), 0);
    const retirados = this.aportes
      .filter(x => x.apm_meta_id === metaId && x.apm_usuario_id === usuarioId && x.apm_tipo === 'retiro')
      .reduce((acc, x) => acc + parseFloat(x.apm_monto), 0);
    return (aportados - retirados).toFixed(2);
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new MetaPortFalso();
  return { app: new MetaApplication(port), port };
}

const datosMeta: Omit<NuevaMeta, 'met_usuario_id'> = {
  met_nombre: 'Viaje a Cartagena',
  met_monto_objetivo: '3000000.00',
  met_fecha_objetivo: '2027-01-01',
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('MetaApplication', () => {
  describe('create', () => {
    it('crea una meta y devuelve su id', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      expect(id).toBe(1);
    });
  });

  describe('update', () => {
    it('actualiza el nombre de una meta en progreso', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      const ok = await app.update(id, 1, { met_nombre: 'Viaje a Medellín' });
      expect(ok).toBe(true);
    });

    it('lanza error si la meta no existe', async () => {
      const { app } = crearApp();
      await expect(app.update(999, 1, { met_nombre: 'X' }))
        .rejects.toThrow('Meta no encontrada');
    });

    it('rechaza modificar una meta completada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      await app.completar(id, 1);
      await expect(app.update(id, 1, { met_nombre: 'Otro' }))
        .rejects.toThrow('No se puede modificar una meta completada o cancelada');
    });

    it('rechaza modificar una meta cancelada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      await app.update(id, 1, { met_estado: 'cancelada' });
      await expect(app.update(id, 1, { met_nombre: 'Otro' }))
        .rejects.toThrow('No se puede modificar una meta completada o cancelada');
    });

    it('lanza error cuando la meta pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      await expect(app.update(id, 2, { met_nombre: 'Hack' }))
        .rejects.toThrow('Meta no encontrada');
    });
  });

  describe('completar', () => {
    it('completa una meta en progreso', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      const ok = await app.completar(id, 1);
      expect(ok).toBe(true);
    });

    it('rechaza completar una meta ya completada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      await app.completar(id, 1);
      await expect(app.completar(id, 1))
        .rejects.toThrow('La meta ya está completada');
    });

    it('rechaza completar una meta cancelada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosMeta);
      await app.update(id, 1, { met_estado: 'cancelada' });
      await expect(app.completar(id, 1))
        .rejects.toThrow('No se puede completar una meta cancelada');
    });

    it('lanza error si la meta no existe', async () => {
      const { app } = crearApp();
      await expect(app.completar(999, 1))
        .rejects.toThrow('Meta no encontrada');
    });
  });

  describe('addAporte', () => {
    it('registra un aporte en una meta activa', async () => {
      const { app } = crearApp();
      const metaId = await app.create(1, datosMeta);
      const aId = await app.addAporte(1, metaId, { apm_tipo: 'aporte', apm_monto: '150000.00' });
      expect(aId).toBe(1);
    });

    it('rechaza un retiro mayor al monto ahorrado', async () => {
      const { app } = crearApp();
      const metaId = await app.create(1, datosMeta);
      await app.addAporte(1, metaId, { apm_tipo: 'aporte', apm_monto: '100000.00' });
      await expect(app.addAporte(1, metaId, { apm_tipo: 'retiro', apm_monto: '200000.00' }))
        .rejects.toThrow('No se puede retirar más de lo ahorrado');
    });

    it('permite retirar exactamente el monto ahorrado', async () => {
      const { app } = crearApp();
      const metaId = await app.create(1, datosMeta);
      await app.addAporte(1, metaId, { apm_tipo: 'aporte', apm_monto: '100000.00' });
      const aId = await app.addAporte(1, metaId, { apm_tipo: 'retiro', apm_monto: '100000.00' });
      expect(aId).toBeGreaterThan(0);
    });

    it('rechaza aportes en una meta completada', async () => {
      const { app } = crearApp();
      const metaId = await app.create(1, datosMeta);
      await app.completar(metaId, 1);
      await expect(app.addAporte(1, metaId, { apm_tipo: 'aporte', apm_monto: '50000.00' }))
        .rejects.toThrow('No se puede registrar movimientos en una meta completada o cancelada');
    });

    it('rechaza aportes en una meta cancelada', async () => {
      const { app } = crearApp();
      const metaId = await app.create(1, datosMeta);
      await app.update(metaId, 1, { met_estado: 'cancelada' });
      await expect(app.addAporte(1, metaId, { apm_tipo: 'aporte', apm_monto: '50000.00' }))
        .rejects.toThrow('No se puede registrar movimientos en una meta completada o cancelada');
    });

    it('lanza error si la meta no existe', async () => {
      const { app } = crearApp();
      await expect(app.addAporte(1, 999, { apm_tipo: 'aporte', apm_monto: '50000.00' }))
        .rejects.toThrow('Meta no encontrada');
    });
  });

  describe('findAll', () => {
    it('rechaza estado inválido', async () => {
      const { app } = crearApp();
      await expect(app.findAll(1, 'inexistente'))
        .rejects.toThrow('Estado inválido');
    });

    it('acepta estado válido "pausada"', async () => {
      const { app } = crearApp();
      await expect(app.findAll(1, 'pausada')).resolves.toBeDefined();
    });
  });

  describe('getAportes', () => {
    it('lanza error si la meta no existe al pedir aportes', async () => {
      const { app } = crearApp();
      await expect(app.getAportes(999, 1))
        .rejects.toThrow('Meta no encontrada');
    });
  });
});
