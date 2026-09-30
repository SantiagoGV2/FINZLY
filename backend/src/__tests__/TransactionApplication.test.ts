import { TransactionApplication } from '../application/TransactionApplication';
import { TransactionPort } from '../domain/TransactionPort';
import { FiltrosTransaccion, Transaction, TipoTransaccion } from '../domain/Transaction';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class TransactionPortFalso implements TransactionPort {
  private txs: Transaction[] = [];
  private nextId = 1;

  async createTransaction(data: Omit<Transaction, 'tra_id' | 'tra_creado_en' | 'tra_actualizado_en'>): Promise<number> {
    const id = this.nextId++;
    const ahora = new Date();
    this.txs.push({ ...data, tra_id: id, tra_creado_en: ahora, tra_actualizado_en: ahora });
    return id;
  }

  async updateTransaction(id: number, usuarioId: number, changes: Partial<Pick<Transaction, 'tra_descripcion' | 'tra_notas' | 'tra_fecha' | 'tra_monto'>>): Promise<boolean> {
    const t = this.txs.find(x => x.tra_id === id && x.tra_usuario_id === usuarioId);
    if (!t) return false;
    Object.assign(t, changes);
    return true;
  }

  async deleteTransaction(id: number, usuarioId: number): Promise<boolean> {
    const idx = this.txs.findIndex(x => x.tra_id === id && x.tra_usuario_id === usuarioId);
    if (idx === -1) return false;
    this.txs.splice(idx, 1);
    return true;
  }

  async getTransactionById(id: number, usuarioId: number): Promise<Transaction | null> {
    return this.txs.find(x => x.tra_id === id && x.tra_usuario_id === usuarioId) ?? null;
  }

  async getTransactions(usuarioId: number, filtros?: FiltrosTransaccion): Promise<Transaction[]> {
    return this.txs.filter(x => x.tra_usuario_id === usuarioId);
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new TransactionPortFalso();
  return { app: new TransactionApplication(port) };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('TransactionApplication', () => {
  describe('createTransaction — ingreso', () => {
    it('crea un ingreso con categoría correctamente', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'ingreso',
        cuenta_id: 10,
        categoria_id: 5,
        monto: '500000.00',
        descripcion: 'Salario julio',
        fecha: '2026-07-01',
      });
      expect(id).toBe(1);
    });

    it('rechaza ingreso sin categoría', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'ingreso',
        cuenta_id: 10,
        monto: '100000.00',
        descripcion: 'Sin cat',
        fecha: '2026-07-01',
      })).rejects.toThrow('Ingreso y gasto requieren categoría');
    });

    it('rechaza ingreso con cuenta destino', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'ingreso',
        cuenta_id: 10,
        cuenta_destino_id: 20,
        categoria_id: 5,
        monto: '100000.00',
        descripcion: 'Con destino',
        fecha: '2026-07-01',
      })).rejects.toThrow('Solo las transferencias tienen cuenta destino');
    });
  });

  describe('createTransaction — gasto', () => {
    it('crea un gasto con categoría correctamente', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'gasto',
        cuenta_id: 10,
        categoria_id: 3,
        monto: '50000.00',
        descripcion: 'Mercado',
        fecha: '2026-07-05',
      });
      expect(id).toBe(1);
    });

    it('rechaza gasto sin categoría', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'gasto',
        cuenta_id: 10,
        monto: '50000.00',
        descripcion: 'Sin cat',
        fecha: '2026-07-05',
      })).rejects.toThrow('Ingreso y gasto requieren categoría');
    });
  });

  describe('createTransaction — transferencia', () => {
    it('crea una transferencia entre cuentas distintas', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'transferencia',
        cuenta_id: 10,
        cuenta_destino_id: 20,
        monto: '200000.00',
        descripcion: 'Ahorro',
        fecha: '2026-07-10',
      });
      expect(id).toBe(1);
    });

    it('rechaza transferencia sin cuenta destino', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'transferencia',
        cuenta_id: 10,
        monto: '200000.00',
        descripcion: 'Sin destino',
        fecha: '2026-07-10',
      })).rejects.toThrow('Transferencia requiere cuenta destino');
    });

    it('rechaza transferencia donde origen y destino son la misma cuenta', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'transferencia',
        cuenta_id: 10,
        cuenta_destino_id: 10,
        monto: '200000.00',
        descripcion: 'Misma cuenta',
        fecha: '2026-07-10',
      })).rejects.toThrow('La cuenta destino debe ser diferente a la cuenta origen');
    });

    it('rechaza transferencia con categoría asignada', async () => {
      const { app } = crearApp();
      await expect(app.createTransaction(1, {
        tipo: 'transferencia',
        cuenta_id: 10,
        cuenta_destino_id: 20,
        categoria_id: 5,
        monto: '200000.00',
        descripcion: 'Con cat',
        fecha: '2026-07-10',
      })).rejects.toThrow('Las transferencias no llevan categoría');
    });
  });

  describe('updateTransaction', () => {
    it('actualiza la descripción de una transacción existente', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'gasto', cuenta_id: 10, categoria_id: 3,
        monto: '50000.00', descripcion: 'Original', fecha: '2026-07-05',
      });
      const ok = await app.updateTransaction(id, 1, { tra_descripcion: 'Actualizada' });
      expect(ok).toBe(true);
    });

    it('lanza error al actualizar transacción inexistente', async () => {
      const { app } = crearApp();
      await expect(app.updateTransaction(999, 1, { tra_descripcion: 'X' }))
        .rejects.toThrow('Transacción no encontrada');
    });

    it('lanza error cuando la transacción pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'gasto', cuenta_id: 10, categoria_id: 3,
        monto: '50000.00', descripcion: 'Tx usuario 1', fecha: '2026-07-05',
      });
      await expect(app.updateTransaction(id, 2, { tra_descripcion: 'Hack' }))
        .rejects.toThrow('Transacción no encontrada');
    });
  });

  describe('deleteTransaction', () => {
    it('elimina una transacción del usuario', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'ingreso', cuenta_id: 10, categoria_id: 5,
        monto: '100000.00', descripcion: 'A borrar', fecha: '2026-07-01',
      });
      const ok = await app.deleteTransaction(id, 1);
      expect(ok).toBe(true);
    });

    it('lanza error al eliminar transacción de otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.createTransaction(1, {
        tipo: 'ingreso', cuenta_id: 10, categoria_id: 5,
        monto: '100000.00', descripcion: 'Ajena', fecha: '2026-07-01',
      });
      await expect(app.deleteTransaction(id, 2))
        .rejects.toThrow('Transacción no encontrada');
    });
  });
});
