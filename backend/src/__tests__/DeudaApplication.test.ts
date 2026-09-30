import { DeudaApplication } from '../application/DeudaApplication';
import { DeudaPort, NuevaDeuda, CambiosDeuda, NuevoPagoDeuda } from '../domain/DeudaPort';
import { Deuda, DeudaConEstado, EstadoDeuda, PagoDeuda } from '../domain/Deuda';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class DeudaPortFalso implements DeudaPort {
  private deudas: Deuda[] = [];
  private pagos: PagoDeuda[] = [];
  private nextDeudaId = 1;
  private nextPagoId = 1;

  async create(data: NuevaDeuda): Promise<number> {
    const id = this.nextDeudaId++;
    this.deudas.push({
      deu_id: id,
      deu_usuario_id: data.deu_usuario_id,
      deu_direccion: data.deu_direccion,
      deu_contraparte: data.deu_contraparte,
      deu_tipo: data.deu_tipo,
      deu_monto_inicial: data.deu_monto_inicial,
      deu_tasa_interes_ea: data.deu_tasa_interes_ea ?? '0',
      deu_cuota_mensual: data.deu_cuota_mensual ?? null,
      deu_dia_pago: data.deu_dia_pago ?? null,
      deu_fecha_inicio: data.deu_fecha_inicio ?? '2026-01-01',
      deu_fecha_vencimiento: data.deu_fecha_vencimiento ?? null,
      deu_estado: 'activa',
      deu_notas: data.deu_notas ?? null,
      deu_fecha_pagada: null,
    });
    return id;
  }

  async update(id: number, usuarioId: number, changes: CambiosDeuda): Promise<boolean> {
    const d = this.deudas.find(x => x.deu_id === id && x.deu_usuario_id === usuarioId);
    if (!d) return false;
    Object.assign(d, changes);
    return true;
  }

  async cancelar(id: number, usuarioId: number): Promise<boolean> {
    const d = this.deudas.find(x => x.deu_id === id && x.deu_usuario_id === usuarioId);
    if (!d) return false;
    d.deu_estado = 'cancelada';
    return true;
  }

  async findById(id: number, usuarioId: number): Promise<DeudaConEstado | null> {
    const d = this.deudas.find(x => x.deu_id === id && x.deu_usuario_id === usuarioId);
    if (!d) return null;
    const saldo = await this.getSaldoPendiente(id, usuarioId);
    const totalPagado = parseFloat(d.deu_monto_inicial) - parseFloat(saldo);
    return { ...d, estado: d.deu_estado as EstadoDeuda, total_pagado: totalPagado.toFixed(2), total_intereses: '0', saldo_pendiente: saldo };
  }

  async findRaw(id: number, usuarioId: number): Promise<Deuda | null> {
    return this.deudas.find(x => x.deu_id === id && x.deu_usuario_id === usuarioId) ?? null;
  }

  async findAll(usuarioId: number, estado?: EstadoDeuda): Promise<DeudaConEstado[]> {
    const filtered = this.deudas.filter(x => x.deu_usuario_id === usuarioId && (!estado || x.deu_estado === estado));
    return filtered.map(d => ({ ...d, estado: d.deu_estado as EstadoDeuda, total_pagado: '0', total_intereses: '0', saldo_pendiente: d.deu_monto_inicial }));
  }

  async pagar(data: NuevoPagoDeuda): Promise<{ pde_id: number; tra_id: number }> {
    const pId = this.nextPagoId++;
    this.pagos.push({
      pde_id: pId,
      pde_deuda_id: data.pde_deuda_id,
      pde_usuario_id: data.pde_usuario_id,
      pde_monto: data.pde_monto,
      pde_monto_interes: data.pde_monto_interes ?? '0',
      pde_fecha: data.pde_fecha ?? '2026-01-01',
      pde_nota: data.pde_nota ?? null,
      pde_transaccion_id: null,
    });
    return { pde_id: pId, tra_id: pId * 100 };
  }

  async getPagos(deudaId: number, usuarioId: number): Promise<PagoDeuda[]> {
    return this.pagos.filter(x => x.pde_deuda_id === deudaId && x.pde_usuario_id === usuarioId);
  }

  async getSaldoPendiente(deudaId: number, usuarioId: number): Promise<string> {
    const deuda = this.deudas.find(x => x.deu_id === deudaId && x.deu_usuario_id === usuarioId);
    if (!deuda) return '0';
    const totalPagado = this.pagos
      .filter(x => x.pde_deuda_id === deudaId && x.pde_usuario_id === usuarioId)
      .reduce((acc, x) => acc + parseFloat(x.pde_monto), 0);
    return (parseFloat(deuda.deu_monto_inicial) - totalPagado).toFixed(2);
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new DeudaPortFalso();
  return { app: new DeudaApplication(port), port };
}

const datosDeuda: Omit<NuevaDeuda, 'deu_usuario_id'> = {
  deu_direccion: 'debo',
  deu_contraparte: 'Banco Bogotá',
  deu_tipo: 'credito_consumo',
  deu_monto_inicial: '5000000.00',
  deu_tasa_interes_ea: '24.5',
};

const datosPago = {
  pde_monto: '500000.00',
  pde_cuenta_id: 10,
  pde_categoria_id: 3,
  pde_descripcion: 'Cuota crédito',
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('DeudaApplication', () => {
  describe('create', () => {
    it('crea una deuda y devuelve su id', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      expect(id).toBe(1);
    });
  });

  describe('update', () => {
    it('actualiza la contraparte de una deuda activa', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      const ok = await app.update(id, 1, { deu_contraparte: 'Bancolombia' });
      expect(ok).toBe(true);
    });

    it('lanza error si la deuda no existe', async () => {
      const { app } = crearApp();
      await expect(app.update(999, 1, { deu_contraparte: 'X' }))
        .rejects.toThrow('Deuda no encontrada');
    });

    it('lanza error cuando la deuda pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await expect(app.update(id, 2, { deu_contraparte: 'Hack' }))
        .rejects.toThrow('Deuda no encontrada');
    });

    it('rechaza modificar una deuda ya pagada', async () => {
      const { app, port } = crearApp();
      const id = await app.create(1, datosDeuda);
      const deuda = await port.findRaw(id, 1);
      deuda!.deu_estado = 'pagada';
      await expect(app.update(id, 1, { deu_contraparte: 'Otro' }))
        .rejects.toThrow('No se puede modificar una deuda pagada o cancelada');
    });

    it('rechaza modificar una deuda cancelada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await app.cancelar(id, 1);
      await expect(app.update(id, 1, { deu_contraparte: 'Otro' }))
        .rejects.toThrow('No se puede modificar una deuda pagada o cancelada');
    });
  });

  describe('cancelar', () => {
    it('cancela una deuda activa', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      const ok = await app.cancelar(id, 1);
      expect(ok).toBe(true);
    });

    it('lanza error si la deuda no existe', async () => {
      const { app } = crearApp();
      await expect(app.cancelar(999, 1))
        .rejects.toThrow('Deuda no encontrada');
    });

    it('rechaza cancelar una deuda ya pagada', async () => {
      const { app, port } = crearApp();
      const id = await app.create(1, datosDeuda);
      const deuda = await port.findRaw(id, 1);
      deuda!.deu_estado = 'pagada';
      await expect(app.cancelar(id, 1))
        .rejects.toThrow('No se puede cancelar una deuda ya pagada');
    });

    it('rechaza cancelar una deuda ya cancelada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await app.cancelar(id, 1);
      await expect(app.cancelar(id, 1))
        .rejects.toThrow('La deuda ya está cancelada');
    });
  });

  describe('pagar', () => {
    it('registra un pago parcial correctamente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      const result = await app.pagar(1, id, datosPago);
      expect(result.pde_id).toBeGreaterThan(0);
      expect(result.tra_id).toBeGreaterThan(0);
    });

    it('rechaza un pago que supera el saldo pendiente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await expect(app.pagar(1, id, { ...datosPago, pde_monto: '9999999.00' }))
        .rejects.toThrow('El pago supera el saldo pendiente de la deuda');
    });

    it('rechaza pagar una deuda ya pagada', async () => {
      const { app, port } = crearApp();
      const id = await app.create(1, datosDeuda);
      const deuda = await port.findRaw(id, 1);
      deuda!.deu_estado = 'pagada';
      await expect(app.pagar(1, id, datosPago))
        .rejects.toThrow('La deuda ya está pagada');
    });

    it('rechaza pagar una deuda cancelada', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await app.cancelar(id, 1);
      await expect(app.pagar(1, id, datosPago))
        .rejects.toThrow('No se puede pagar una deuda cancelada');
    });

    it('rechaza cuando el interés supera el monto total del pago', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await expect(app.pagar(1, id, { ...datosPago, pde_monto_interes: '600000.00' }))
        .rejects.toThrow('El monto de interés no puede superar el monto total del pago');
    });

    it('acepta cuando el interés es igual al monto total del pago', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      const result = await app.pagar(1, id, { ...datosPago, pde_monto_interes: '500000.00' });
      expect(result.pde_id).toBeGreaterThan(0);
    });

    it('lanza error si la deuda no existe', async () => {
      const { app } = crearApp();
      await expect(app.pagar(1, 999, datosPago))
        .rejects.toThrow('Deuda no encontrada');
    });
  });

  describe('getPagos', () => {
    it('lanza error si la deuda no existe al consultar pagos', async () => {
      const { app } = crearApp();
      await expect(app.getPagos(999, 1))
        .rejects.toThrow('Deuda no encontrada');
    });

    it('devuelve los pagos de una deuda existente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosDeuda);
      await app.pagar(1, id, datosPago);
      const pagos = await app.getPagos(id, 1);
      expect(pagos).toHaveLength(1);
    });
  });

  describe('findAll', () => {
    it('rechaza estado inválido', async () => {
      const { app } = crearApp();
      await expect(app.findAll(1, 'inexistente'))
        .rejects.toThrow('Estado inválido');
    });
  });
});
