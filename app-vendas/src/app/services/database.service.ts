import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private _storage: Storage | null = null;
  private _initialized = false;

  constructor(private storage: Storage) {}

  async init() {
    if (this._initialized) return;
    this._initialized = true;
    const s = await this.storage.create();
    this._storage = s;
    await this.criarTabelasIniciais();
  }

  private async criarTabelasIniciais() {
    // Inicializa as "tabelas" se não existirem
    const tabelas = ['usuarios', 'clientes', 'produtos', 'vendas', 'itens_venda', 'financeiro_receber'];
    for (const tabela of tabelas) {
      const dados = await this._storage?.get(tabela);
      if (!dados) {
        await this._storage?.set(tabela, []);
      }
    }
    // Criar os usuários padrão se não existirem
    let usuarios = await this.getAll('usuarios');
    
    if (!usuarios.find((u: any) => u.email === 'admin')) {
      await this.inserir('usuarios', {
        id: this.gerarId(),
        nome: 'Administrador',
        email: 'admin',
        senha: 'admin',
        perfil: 'admin',
        dataCriacao: new Date().toISOString()
      });
    }

    if (!usuarios.find((u: any) => u.email === 'chefe')) {
      await this.inserir('usuarios', {
        id: this.gerarId(),
        nome: 'Diretor / Chefe',
        email: 'chefe',
        senha: 'chefe',
        perfil: 'chefe',
        dataCriacao: new Date().toISOString()
      });
    }

    if (!usuarios.find((u: any) => u.email === 'funcionario')) {
      await this.inserir('usuarios', {
        id: this.gerarId(),
        nome: 'Funcionário Vendedor',
        email: 'funcionario',
        senha: 'funcionario',
        perfil: 'funcionario',
        dataCriacao: new Date().toISOString()
      });
    }
  }

  // ----- Operações Genéricas (CRUD) -----

  async getAll(tabela: string): Promise<any[]> {
    await this.init();
    return (await this._storage?.get(tabela)) || [];
  }

  async getById(tabela: string, id: string): Promise<any | null> {
    const dados = await this.getAll(tabela);
    return dados.find((item: any) => item.id === id) || null;
  }

  async inserir(tabela: string, registro: any): Promise<any> {
    await this.init();
    const dados = await this.getAll(tabela);
    dados.push(registro);
    await this._storage?.set(tabela, dados);
    return registro;
  }

  async atualizar(tabela: string, id: string, dadosAtualizados: any): Promise<boolean> {
    await this.init();
    const dados = await this.getAll(tabela);
    const index = dados.findIndex((item: any) => item.id === id);
    if (index === -1) return false;
    dados[index] = { ...dados[index], ...dadosAtualizados };
    await this._storage?.set(tabela, dados);
    return true;
  }

  async remover(tabela: string, id: string): Promise<boolean> {
    await this.init();
    let dados = await this.getAll(tabela);
    const tamanhoOriginal = dados.length;
    dados = dados.filter((item: any) => item.id !== id);
    if (dados.length === tamanhoOriginal) return false;
    await this._storage?.set(tabela, dados);
    return true;
  }

  // ----- Busca por campo UNIQUE -----

  async buscarPorCampo(tabela: string, campo: string, valor: any): Promise<any | null> {
    const dados = await this.getAll(tabela);
    return dados.find((item: any) => item[campo] === valor) || null;
  }

  async existeCampo(tabela: string, campo: string, valor: any, excluirId?: string): Promise<boolean> {
    const dados = await this.getAll(tabela);
    return dados.some((item: any) => item[campo] === valor && item.id !== excluirId);
  }

  // ----- Utilitários -----

  gerarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  // Salva uma tabela inteira (usado em transações atômicas)
  async salvarTabela(tabela: string, dados: any[]) {
    await this.init();
    await this._storage?.set(tabela, dados);
  }

  // ----- Token de sessão -----

  async setToken(token: string) {
    await this.init();
    await this._storage?.set('userToken', token);
  }

  async getToken(): Promise<string | null> {
    await this.init();
    return await this._storage?.get('userToken');
  }

  async removeToken() {
    await this.init();
    await this._storage?.remove('userToken');
  }
}
