import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private tabela = 'clientes';

  constructor(private db: DatabaseService) {}

  async listar(): Promise<any[]> {
    return await this.db.getAll(this.tabela);
  }

  async buscarPorId(id: string): Promise<any | null> {
    return await this.db.getById(this.tabela, id);
  }

  async cadastrar(cliente: any): Promise<{ sucesso: boolean; mensagem: string; dados?: any }> {
    // Validação de CPF UNIQUE
    if (cliente.cpf) {
      const existe = await this.db.existeCampo(this.tabela, 'cpf', cliente.cpf);
      if (existe) {
        return { sucesso: false, mensagem: 'CPF já cadastrado no sistema.' };
      }
    }

    const novoCliente = {
      ...cliente,
      id: this.db.gerarId(),
      dataCadastro: new Date().toISOString()
    };

    await this.db.inserir(this.tabela, novoCliente);
    return { sucesso: true, mensagem: 'Cliente cadastrado com sucesso!', dados: novoCliente };
  }

  async atualizar(id: string, dados: any): Promise<{ sucesso: boolean; mensagem: string }> {
    // Verifica CPF UNIQUE ao editar
    if (dados.cpf) {
      const existe = await this.db.existeCampo(this.tabela, 'cpf', dados.cpf, id);
      if (existe) {
        return { sucesso: false, mensagem: 'CPF já pertence a outro cliente.' };
      }
    }

    const ok = await this.db.atualizar(this.tabela, id, dados);
    return ok
      ? { sucesso: true, mensagem: 'Cliente atualizado com sucesso!' }
      : { sucesso: false, mensagem: 'Cliente não encontrado.' };
  }

  async remover(id: string): Promise<boolean> {
    return await this.db.remover(this.tabela, id);
  }
}
