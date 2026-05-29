import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public isAuthenticated = false;
  public usuarioLogado: any = null;

  constructor(private db: DatabaseService) {}

  async login(email: string, senha: string): Promise<boolean> {
    await this.db.init();
    const usuarios = await this.db.getAll('usuarios');
    const usuario = usuarios.find(
      (u: any) => u.email === email && u.senha === senha
    );
    if (usuario) {
      this.isAuthenticated = true;
      this.usuarioLogado = usuario;
      await this.db.setToken(usuario.id);
      return true;
    }
    return false;
  }

  async logout() {
    this.isAuthenticated = false;
    this.usuarioLogado = null;
    await this.db.removeToken();
  }

  async checkToken(): Promise<boolean> {
    const token = await this.db.getToken();
    if (token) {
      const usuario = await this.db.getById('usuarios', token);
      if (usuario) {
        this.isAuthenticated = true;
        this.usuarioLogado = usuario;
        return true;
      }
    }
    this.isAuthenticated = false;
    return false;
  }
}
