import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private tabela = 'produtos';

  constructor(private db: DatabaseService) {}

  async listar(): Promise<any[]> {
    return await this.db.getAll(this.tabela);
  }

  async buscarPorId(id: string): Promise<any | null> {
    return await this.db.getById(this.tabela, id);
  }

  async cadastrar(produto: any): Promise<{ sucesso: boolean; mensagem: string; dados?: any }> {
    // Validação de código UNIQUE
    if (produto.codigo) {
      const existe = await this.db.existeCampo(this.tabela, 'codigo', produto.codigo);
      if (existe) {
        return { sucesso: false, mensagem: 'Código de produto já existe.' };
      }
    }

    const novoProduto = {
      ...produto,
      id: this.db.gerarId(),
      estoque: produto.estoque || 0,
      dataCadastro: new Date().toISOString()
    };

    await this.db.inserir(this.tabela, novoProduto);
    return { sucesso: true, mensagem: 'Produto cadastrado com sucesso!', dados: novoProduto };
  }

  async atualizar(id: string, dados: any): Promise<{ sucesso: boolean; mensagem: string }> {
    if (dados.codigo) {
      const existe = await this.db.existeCampo(this.tabela, 'codigo', dados.codigo, id);
      if (existe) {
        return { sucesso: false, mensagem: 'Código já pertence a outro produto.' };
      }
    }

    const ok = await this.db.atualizar(this.tabela, id, dados);
    return ok
      ? { sucesso: true, mensagem: 'Produto atualizado com sucesso!' }
      : { sucesso: false, mensagem: 'Produto não encontrado.' };
  }

  async remover(id: string): Promise<boolean> {
    return await this.db.remover(this.tabela, id);
  }

  // Deduz estoque de um produto
  async deduzirEstoque(id: string, quantidade: number): Promise<boolean> {
    const produto = await this.buscarPorId(id);
    if (!produto || produto.estoque < quantidade) return false;
    return (await this.db.atualizar(this.tabela, id, { estoque: produto.estoque - quantidade }));
  }
}
