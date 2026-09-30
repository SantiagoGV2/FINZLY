import { CuentaApplication } from '../application/CuentaApplication';
import { CuentaPort, NuevaCuenta, CambiosCuenta } from '../domain/CuentaPort';
import { CuentaConSaldo, TipoCuenta } from '../domain/Cuenta';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class CuentaPortFalso implements CuentaPort {
  private cuentas: CuentaConSaldo[] = [];
  private nextId = 1;

  async create(data: NuevaCuenta): Promise<number> {
    const id = this.nextId++;
    this.cuentas.push({
      cue_id: id,
      cue_usuario_id: data.cue_usuario_id,
      cue_nombre: data.cue_nombre,
      cue_tipo: data.cue_tipo,
      cue_saldo_inicial: data.cue_saldo_inicial,
      cue_limite_credito: data.cue_limite_credito ?? null,
      cue_color: data.cue_color,
      cue_icono: data.cue_icono,
      cue_incluir_en_total: data.cue_incluir_en_total,
      cue_archivada: false,
      saldo_actual: data.cue_saldo_inicial,
    });
    return id;
  }

  async update(id: number, usuarioId: number, changes: CambiosCuenta): Promise<boolean> {
    const c = this.cuentas.find(x => x.cue_id === id && x.cue_usuario_id === usuarioId);
    if (!c) return false;
    Object.assign(c, changes);
    return true;
  }

  async archive(id: number, usuarioId: number): Promise<boolean> {
    const c = this.cuentas.find(x => x.cue_id === id && x.cue_usuario_id === usuarioId);
    if (!c) return false;
    c.cue_archivada = true;
    return true;
  }

  async findById(id: number, usuarioId: number): Promise<CuentaConSaldo | null> {
    return this.cuentas.find(x => x.cue_id === id && x.cue_usuario_id === usuarioId) ?? null;
  }

  async findAll(usuarioId: number, incluirArchivadas?: boolean): Promise<CuentaConSaldo[]> {
    return this.cuentas.filter(x =>
      x.cue_usuario_id === usuarioId &&
      (incluirArchivadas ? true : !x.cue_archivada)
    );
  }

  async hasTransactions(id: number, usuarioId: number): Promise<boolean> {
    return false;
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new CuentaPortFalso();
  return { app: new CuentaApplication(port), port };
}

const datosBase: Omit<NuevaCuenta, 'cue_usuario_id'> = {
  cue_nombre: 'Bancolombia',
  cue_tipo: 'banco',
  cue_saldo_inicial: '1000000.00',
  cue_color: '#004b87',
  cue_icono: 'bank',
  cue_incluir_en_total: true,
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('CuentaApplication', () => {
  describe('create', () => {
    it('crea una cuenta bancaria correctamente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      expect(id).toBe(1);
    });

    it('crea una tarjeta de crédito con límite correctamente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, {
        ...datosBase,
        cue_tipo: 'tarjeta_credito',
        cue_limite_credito: '5000000.00',
      });
      expect(id).toBe(1);
    });

    it('rechaza límite de crédito en cuenta que no es tarjeta de crédito', async () => {
      const { app } = crearApp();
      await expect(app.create(1, {
        ...datosBase,
        cue_tipo: 'banco',
        cue_limite_credito: '1000000.00',
      })).rejects.toThrow('El límite de crédito solo aplica para tarjetas de crédito');
    });

    it('rechaza límite de crédito en cuenta de ahorro', async () => {
      const { app } = crearApp();
      await expect(app.create(1, {
        ...datosBase,
        cue_tipo: 'ahorro',
        cue_limite_credito: '500000.00',
      })).rejects.toThrow('El límite de crédito solo aplica para tarjetas de crédito');
    });

    it('rechaza límite de crédito en cuenta efectivo', async () => {
      const { app } = crearApp();
      await expect(app.create(1, {
        ...datosBase,
        cue_tipo: 'efectivo',
        cue_limite_credito: '200000.00',
      })).rejects.toThrow('El límite de crédito solo aplica para tarjetas de crédito');
    });

    it('crea cuenta sin límite de crédito (valor null) sin error', async () => {
      const { app } = crearApp();
      const id = await app.create(1, { ...datosBase, cue_limite_credito: null });
      expect(id).toBe(1);
    });
  });

  describe('update', () => {
    it('actualiza el nombre de una cuenta existente', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      const ok = await app.update(id, 1, { cue_nombre: 'Davivienda' });
      expect(ok).toBe(true);
    });

    it('lanza error al actualizar cuenta inexistente', async () => {
      const { app } = crearApp();
      await expect(app.update(999, 1, { cue_nombre: 'X' }))
        .rejects.toThrow('Cuenta no encontrada');
    });

    it('lanza error cuando la cuenta pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      await expect(app.update(id, 2, { cue_nombre: 'Hack' }))
        .rejects.toThrow('Cuenta no encontrada');
    });

    it('rechaza asignar límite de crédito a cuenta de tipo banco', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      await expect(app.update(id, 1, { cue_limite_credito: '2000000.00' }))
        .rejects.toThrow('El límite de crédito solo aplica para tarjetas de crédito');
    });
  });

  describe('archive', () => {
    it('archiva una cuenta del usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      const ok = await app.archive(id, 1);
      expect(ok).toBe(true);
    });

    it('lanza error al archivar cuenta de otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      await expect(app.archive(id, 2))
        .rejects.toThrow('Cuenta no encontrada');
    });
  });

  describe('findById', () => {
    it('devuelve null cuando el id no pertenece al usuario', async () => {
      const { app } = crearApp();
      const id = await app.create(1, datosBase);
      const cuenta = await app.findById(id, 2);
      expect(cuenta).toBeNull();
    });
  });
});
