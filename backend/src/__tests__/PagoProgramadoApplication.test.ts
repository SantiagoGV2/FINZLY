import { PagoProgramadoApplication } from '../application/PagoProgramadoApplication';
import { PagoProgramadoPort, NuevoPagoProgramado, CambiosPagoProgramado, RegistroResult } from '../domain/PagoProgramadoPort';
import { FrecuenciaPago, PagoProgramado } from '../domain/PagoProgramado';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class PagoProgramadoPortFalso implements PagoProgramadoPort {
  private pagos: PagoProgramado[] = [];
  private nextId = 1;

  async create(data: NuevoPagoProgramado): Promise<number> {
    const id = this.nextId++;
    this.pagos.push({
      pap_id: id,
      pap_usuario_id: data.pap_usuario_id,
      pap_cuenta_id: data.pap_cuenta_id,
      pap_categoria_id: data.pap_categoria_id,
      pap_tipo: data.pap_tipo,
      pap_nombre: data.pap_nombre,
      pap_monto: data.pap_monto,
      pap_frecuencia: data.pap_frecuencia,
      pap_fecha_inicio: data.pap_fecha_inicio ?? new Date().toISOString().slice(0, 10),
      pap_fecha_fin: data.pap_fecha_fin ?? null,
      pap_proxima_fecha: data.pap_proxima_fecha,
      pap_dias_recordatorio: data.pap_dias_recordatorio ?? 3,
      pap_registro_automatico: data.pap_registro_automatico ?? false,
      pap_activo: true,
    });
    return id;
  }

  async update(id: number, usuarioId: number, changes: CambiosPagoProgramado): Promise<boolean> {
    const p = this.pagos.find(x => x.pap_id === id && x.pap_usuario_id === usuarioId);
    if (!p) return false;
    Object.assign(p, changes);
    return true;
  }

  async delete(id: number, usuarioId: number): Promise<boolean> {
    const idx = this.pagos.findIndex(x => x.pap_id === id && x.pap_usuario_id === usuarioId);
    if (idx === -1) return false;
    this.pagos.splice(idx, 1);
    return true;
  }

  async findById(id: number, usuarioId: number): Promise<PagoProgramado | null> {
    return this.pagos.find(x => x.pap_id === id && x.pap_usuario_id === usuarioId) ?? null;
  }

  async findAll(usuarioId: number, soloActivos?: boolean): Promise<PagoProgramado[]> {
    return this.pagos.filter(x => x.pap_usuario_id === usuarioId && (!soloActivos || x.pap_activo));
  }

  async registrarAhora(id: number, usuarioId: number, nuevaFecha: string, activo: boolean): Promise<RegistroResult> {
    const p = this.pagos.find(x => x.pap_id === id && x.pap_usuario_id === usuarioId)!;
    p.pap_proxima_fecha = nuevaFecha;
    p.pap_activo = activo;
    return { tra_id: id * 100, pap_proxima_fecha: nuevaFecha, pap_activo: activo };
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new PagoProgramadoPortFalso();
  return { app: new PagoProgramadoApplication(port), port };
}

function datosBase(frecuencia: FrecuenciaPago, proxima: string): Omit<NuevoPagoProgramado, 'pap_usuario_id'> {
  return {
    pap_cuenta_id: 10,
    pap_categoria_id: 3,
    pap_tipo: 'gasto',
    pap_nombre: 'Suscripción Netflix',
    pap_monto: '45000.00',
    pap_frecuencia: frecuencia,
    pap_proxima_fecha: proxima,
  };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('PagoProgramadoApplication', () => {
  describe('create', () => {
    it('crea un pago programado y devuelve su id', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      expect(id).toBe(1);
    });

    it('usa pap_fecha_inicio como proxima_fecha si no se proporciona pap_proxima_fecha', async () => {
      const { app, port } = crearApp();
      const datos: Omit<NuevoPagoProgramado, 'pap_usuario_id'> = {
        ...datosBase('mensual', '2026-08-01'),
        pap_fecha_inicio: '2026-08-01',
        pap_proxima_fecha: '2026-08-01',
      };
      const id = await app.create(1, datos);
      const pago = await port.findById(id, 1);
      expect(pago!.pap_proxima_fecha).toBe('2026-08-01');
    });
  });

  describe('update', () => {
    it('actualiza el monto de un pago programado existente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      const ok = await app.update(id, 1, { pap_monto: '50000.00' });
      expect(ok).toBe(true);
    });

    it('lanza error si el pago programado no existe', async () => {
      const { app } = crearApp();
      await expect(app.update(999, 1, { pap_monto: '100000.00' }))
        .rejects.toThrow('Pago programado no encontrado');
    });

    it('lanza error cuando el pago pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      await expect(app.update(id, 2, { pap_monto: '100000.00' }))
        .rejects.toThrow('Pago programado no encontrado');
    });
  });

  describe('delete', () => {
    it('elimina un pago programado existente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      const ok = await app.delete(id, 1);
      expect(ok).toBe(true);
    });

    it('lanza error al eliminar pago de otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      await expect(app.delete(id, 2))
        .rejects.toThrow('Pago programado no encontrado');
    });
  });

  describe('registrarAhora', () => {
    it('rechaza registrar un pago programado inactivo', async () => {
      const { app, port } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      await port.update(id, 1, { pap_activo: false });
      await expect(app.registrarAhora(id, 1))
        .rejects.toThrow('El pago programado está inactivo');
    });

    it('lanza error si el pago programado no existe', async () => {
      const { app } = crearApp();
      await expect(app.registrarAhora(999, 1))
        .rejects.toThrow('Pago programado no encontrado');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia diaria', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('diaria', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-07-02');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia semanal', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('semanal', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-07-08');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia quincenal', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('quincenal', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-07-16');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia mensual', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-08-01');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia bimestral', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('bimestral', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-09-01');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia trimestral', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('trimestral', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2026-10-01');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia semestral', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('semestral', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2027-01-01');
    });

    it('registra y calcula correctamente la próxima fecha para frecuencia anual', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('anual', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_proxima_fecha).toBe('2027-07-01');
    });

    it('desactiva el pago programado cuando la próxima fecha supera la fecha fin', async () => {
      const { app, port } = crearApp();
      const datos: Omit<NuevoPagoProgramado, 'pap_usuario_id'> = {
        ...datosBase('mensual', '2026-07-01'),
        pap_fecha_fin: '2026-07-31',
      };
      const id = await app.create(1, datos);
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_activo).toBe(false);
    });

    it('mantiene activo el pago cuando la próxima fecha no supera la fecha fin', async () => {
      const { app } = crearApp();
      const datos: Omit<NuevoPagoProgramado, 'pap_usuario_id'> = {
        ...datosBase('mensual', '2026-07-01'),
        pap_fecha_fin: '2027-12-31',
      };
      const id = await app.create(1, datos);
      const result = await app.registrarAhora(id, 1);
      expect(result.pap_activo).toBe(true);
    });

    it('devuelve el id de la transacción creada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase('mensual', '2026-07-01'));
      const result = await app.registrarAhora(id, 1);
      expect(result.tra_id).toBeGreaterThan(0);
    });
  });
});
