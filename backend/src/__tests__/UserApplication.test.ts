import { UserApplication } from '../application/UserApplication';
import { UserPort, NuevoUsuario } from '../domain/UserPort';
import { PasswordPort } from '../domain/PasswordPort';
import { TokenPort, TokenPayload } from '../domain/TokenPort';
import { User, UserCredentials } from '../domain/User';

// ─── Ports falsos in-memory ──────────────────────────────────────────────────

class UserPortFalso implements UserPort {
  private usuarios: (User & { usu_password_hash: string })[] = [];
  private nextId = 1;

  async createUser(data: NuevoUsuario): Promise<number> {
    const id = this.nextId++;
    const ahora = new Date();
    this.usuarios.push({
      usu_id: id,
      usu_nombre: data.usu_nombre,
      usu_email: data.usu_email,
      usu_password_hash: data.usu_password_hash,
      usu_moneda: data.usu_moneda ?? 'COP',
      usu_zona_horaria: data.usu_zona_horaria ?? 'America/Bogota',
      usu_activo: true,
      usu_ultimo_acceso: null,
      usu_creado_en: ahora,
      usu_actualizado_en: ahora,
    });
    return id;
  }

  async updateUser(id: number, changes: Partial<User & { usu_password_hash?: string }>): Promise<boolean> {
    const u = this.usuarios.find(x => x.usu_id === id);
    if (!u) return false;
    Object.assign(u, changes);
    return true;
  }

  async deleteUser(id: number): Promise<boolean> {
    const idx = this.usuarios.findIndex(x => x.usu_id === id);
    if (idx === -1) return false;
    this.usuarios.splice(idx, 1);
    return true;
  }

  async getUserById(id: number): Promise<User | null> {
    const u = this.usuarios.find(x => x.usu_id === id);
    if (!u) return null;
    const { usu_password_hash: _, ...user } = u;
    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const u = this.usuarios.find(x => x.usu_email === email);
    if (!u) return null;
    const { usu_password_hash: _, ...user } = u;
    return user;
  }

  async getCredentials(email: string): Promise<UserCredentials | null> {
    const u = this.usuarios.find(x => x.usu_email === email);
    if (!u) return null;
    return {
      usu_id: u.usu_id,
      usu_email: u.usu_email,
      usu_password_hash: u.usu_password_hash,
      usu_activo: u.usu_activo,
    };
  }
}

class PasswordPortFalso implements PasswordPort {
  async hash(plain: string): Promise<string> { return `hashed:${plain}`; }
  async compare(plain: string, hash: string): Promise<boolean> { return hash === `hashed:${plain}`; }
}

class TokenPortFalso implements TokenPort {
  generate(payload: TokenPayload): string { return `token:${payload.usuario_id}:${payload.email}`; }
  verify(token: string): TokenPayload {
    const parts = token.split(':');
    return { usuario_id: Number(parts[1]), email: parts[2] };
  }
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function crearApp() {
  const port = new UserPortFalso();
  const password = new PasswordPortFalso();
  const token = new TokenPortFalso();
  return { app: new UserApplication(port, password, token), port };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('UserApplication', () => {
  describe('createUser', () => {
    it('crea un usuario y devuelve su id', async () => {
      const { app } = crearApp();
      const id = await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      expect(id).toBe(1);
    });

    it('rechaza crear usuario con correo duplicado', async () => {
      const { app } = crearApp();
      await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      await expect(app.createUser('Otro', 'ana@mail.com', 'otro'))
        .rejects.toThrow('El correo ya está registrado');
    });
  });

  describe('login', () => {
    it('devuelve un token cuando las credenciales son correctas', async () => {
      const { app } = crearApp();
      await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      const tkn = await app.login('ana@mail.com', 'pass123');
      expect(tkn).toContain('token:');
    });

    it('rechaza login con contraseña incorrecta', async () => {
      const { app } = crearApp();
      await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      await expect(app.login('ana@mail.com', 'equivocada'))
        .rejects.toThrow('Credenciales inválidas');
    });

    it('rechaza login cuando el usuario no existe', async () => {
      const { app } = crearApp();
      await expect(app.login('noexiste@mail.com', 'pass'))
        .rejects.toThrow('Credenciales inválidas');
    });

    it('rechaza login cuando el usuario está inactivo', async () => {
      const { app, port } = crearApp();
      const id = await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      await port.updateUser(id, { usu_activo: false });
      await expect(app.login('ana@mail.com', 'pass123'))
        .rejects.toThrow('Credenciales inválidas');
    });
  });

  describe('updateUser', () => {
    it('actualiza el nombre de un usuario existente', async () => {
      const { app } = crearApp();
      const id = await app.createUser('Ana García', 'ana@mail.com', 'pass123');
      const result = await app.updateUser(id, { usu_nombre: 'Ana P.' });
      expect(result).toBe(true);
    });

    it('lanza error si el usuario no existe', async () => {
      const { app } = crearApp();
      await expect(app.updateUser(999, { usu_nombre: 'X' }))
        .rejects.toThrow('Usuario no encontrado');
    });

    it('rechaza cambiar email a uno ya en uso por otro usuario', async () => {
      const { app } = crearApp();
      await app.createUser('Ana', 'ana@mail.com', 'pass1');
      const id2 = await app.createUser('Beatriz', 'bea@mail.com', 'pass2');
      await expect(app.updateUser(id2, { usu_email: 'ana@mail.com' }))
        .rejects.toThrow('El correo ya está en uso');
    });
  });

  describe('deleteUser', () => {
    it('elimina un usuario existente', async () => {
      const { app } = crearApp();
      const id = await app.createUser('Ana', 'ana@mail.com', 'pass');
      const result = await app.deleteUser(id);
      expect(result).toBe(true);
    });

    it('lanza error al eliminar usuario inexistente', async () => {
      const { app } = crearApp();
      await expect(app.deleteUser(999))
        .rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('getUserById', () => {
    it('devuelve el usuario cuando existe', async () => {
      const { app } = crearApp();
      const id = await app.createUser('Ana', 'ana@mail.com', 'pass');
      const usuario = await app.getUserById(id);
      expect(usuario).not.toBeNull();
      expect(usuario!.usu_nombre).toBe('Ana');
    });

    it('devuelve null para un id inexistente', async () => {
      const { app } = crearApp();
      const usuario = await app.getUserById(999);
      expect(usuario).toBeNull();
    });
  });
});
