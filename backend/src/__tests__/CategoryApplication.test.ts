import { CategoryApplication } from '../application/CategoryApplication';
import { CategoryPort } from '../domain/CategoryPort';
import { Category } from '../domain/Category';

// ─── Port falso in-memory ────────────────────────────────────────────────────

class CategoryPortFalso implements CategoryPort {
  private cats: Category[] = [];
  private nextId = 1;

  async createCategory(data: Omit<Category, 'cat_id'>): Promise<number> {
    const id = this.nextId++;
    this.cats.push({ ...data, cat_id: id });
    return id;
  }

  async updateCategory(id: number, usuarioId: number, changes: Partial<Pick<Category, 'cat_nombre' | 'cat_tipo' | 'cat_color' | 'cat_icono'>>): Promise<boolean> {
    const c = this.cats.find(x => x.cat_id === id && x.cat_usuario_id === usuarioId);
    if (!c) return false;
    Object.assign(c, changes);
    return true;
  }

  async archiveCategory(id: number, usuarioId: number): Promise<boolean> {
    const c = this.cats.find(x => x.cat_id === id && x.cat_usuario_id === usuarioId);
    if (!c) return false;
    c.cat_archivada = true;
    return true;
  }

  async getCategoryById(id: number, usuarioId: number): Promise<Category | null> {
    return this.cats.find(x => x.cat_id === id && x.cat_usuario_id === usuarioId) ?? null;
  }

  async getAllCategories(usuarioId: number): Promise<Category[]> {
    return this.cats.filter(x => x.cat_usuario_id === usuarioId);
  }

  async getCategoriesByType(usuarioId: number, tipo: 'ingreso' | 'gasto'): Promise<Category[]> {
    return this.cats.filter(x => x.cat_usuario_id === usuarioId && x.cat_tipo === tipo);
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new CategoryPortFalso();
  return { app: new CategoryApplication(port), port };
}

const datosCat = {
  cat_nombre: 'Alimentación',
  cat_tipo: 'gasto' as const,
  cat_color: '#ff0000',
  cat_icono: 'food',
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('CategoryApplication', () => {
  describe('createCategory', () => {
    it('crea una categoría y devuelve su id', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      expect(id).toBe(1);
    });

    it('crea categoría de tipo ingreso correctamente', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, { ...datosCat, cat_tipo: 'ingreso', cat_nombre: 'Salario' });
      expect(id).toBe(1);
    });
  });

  describe('updateCategory', () => {
    it('actualiza el nombre de una categoría existente', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      const ok = await app.updateCategory(id, 1, { cat_nombre: 'Comida' });
      expect(ok).toBe(true);
    });

    it('lanza error si la categoría no existe', async () => {
      const { app } = crearApp();
      await expect(app.updateCategory(999, 1, { cat_nombre: 'X' }))
        .rejects.toThrow('Categoría no encontrada');
    });

    it('lanza error cuando la categoría pertenece a otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      await expect(app.updateCategory(id, 999, { cat_nombre: 'X' }))
        .rejects.toThrow('Categoría no encontrada');
    });
  });

  describe('archiveCategory', () => {
    it('archiva una categoría existente del usuario', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      const ok = await app.archiveCategory(id, 1);
      expect(ok).toBe(true);
    });

    it('lanza error al archivar categoría de otro usuario', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      await expect(app.archiveCategory(id, 2))
        .rejects.toThrow('Categoría no encontrada');
    });
  });

  describe('getCategoriesByType', () => {
    it('devuelve solo las categorías del tipo solicitado', async () => {
      const { app } = crearApp();
      await app.createCategory(1, datosCat);
      await app.createCategory(1, { ...datosCat, cat_tipo: 'ingreso', cat_nombre: 'Salario' });
      const gastos = await app.getCategoriesByType(1, 'gasto');
      expect(gastos).toHaveLength(1);
      expect(gastos[0].cat_tipo).toBe('gasto');
    });

    it('no devuelve categorías de otro usuario', async () => {
      const { app } = crearApp();
      await app.createCategory(1, datosCat);
      const cats = await app.getCategoriesByType(2, 'gasto');
      expect(cats).toHaveLength(0);
    });
  });

  describe('getCategoryById', () => {
    it('devuelve null cuando el id no pertenece al usuario', async () => {
      const { app } = crearApp();
      const id = await app.createCategory(1, datosCat);
      const cat = await app.getCategoryById(id, 2);
      expect(cat).toBeNull();
    });
  });
});
