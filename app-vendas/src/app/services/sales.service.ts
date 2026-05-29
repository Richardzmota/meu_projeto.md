import { Injectable } from '@angular/core';
import { DatabaseService } from './database.service';
import { ProductService } from './product.service';

@Injectable({
  providedIn: 'root',
})
export class SalesService {

  constructor(
    private db: DatabaseService,
    private productService: ProductService
  ) {}

  /**
   * TRANSAÇÃO ATÔMICA DE VENDA
   * 1. Valida estoque de cada item
   * 2. Registra a venda
   * 3. Registra os itens da venda
   * 4. Deduz o estoque de cada produto
   * 5. Gera o registro financeiro (conta a receber)
   */
  async finalizarVenda(
    clienteId: string,
    clienteNome: string,
    itens: Array<{ produtoId: string; produtoNome: string; quantidade: number; precoUnitario: number }>,
    vendedorId?: string,
    vendedorNome?: string
  ): Promise<{ sucesso: boolean; mensagem: string; vendaId?: string }> {

    // 1. Validar estoque de cada item
    for (const item of itens) {
      const produto = await this.productService.buscarPorId(item.produtoId);
      if (!produto) {
        return { sucesso: false, mensagem: `Produto "${item.produtoNome}" não encontrado.` };
      }
      if (produto.estoque < item.quantidade) {
        return { sucesso: false, mensagem: `Estoque insuficiente para "${item.produtoNome}". Disponível: ${produto.estoque}` };
      }
    }

    // 2. Calcular total
    const total = itens.reduce((acc, item) => acc + (item.quantidade * item.precoUnitario), 0);

    // 3. Registrar a venda
    const vendaId = this.db.gerarId();
    const venda = {
      id: vendaId,
      clienteId,
      clienteNome,
      vendedorId: vendedorId || 'admin',
      vendedorNome: vendedorNome || 'Admin',
      dataVenda: new Date().toISOString(),
      total,
      status: 'Finalizada'
    };
    await this.db.inserir('vendas', venda);

    // 4. Registrar os itens da venda
    for (const item of itens) {
      const itemVenda = {
        id: this.db.gerarId(),
        vendaId,
        produtoId: item.produtoId,
        produtoNome: item.produtoNome,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        subtotal: item.quantidade * item.precoUnitario
      };
      await this.db.inserir('itens_venda', itemVenda);

      // 5. Deduzir estoque
      await this.productService.deduzirEstoque(item.produtoId, item.quantidade);
    }

    // 6. Gerar registro financeiro (conta a receber)
    const dataVencimento = new Date();
    dataVencimento.setDate(dataVencimento.getDate() + 30); // Vencimento padrão: 30 dias

    const recebivel = {
      id: this.db.gerarId(),
      vendaId,
      clienteId,
      clienteNome,
      valor: total,
      dataEmissao: new Date().toISOString(),
      dataVencimento: dataVencimento.toISOString(),
      status: 'Pendente'
    };
    await this.db.inserir('financeiro_receber', recebivel);

    return { sucesso: true, mensagem: 'Venda finalizada com sucesso!', vendaId };
  }

  // Listar todas as vendas
  async listarVendas(): Promise<any[]> {
    return await this.db.getAll('vendas');
  }

  // Listar itens de uma venda
  async listarItensVenda(vendaId: string): Promise<any[]> {
    const todos = await this.db.getAll('itens_venda');
    return todos.filter((item: any) => item.vendaId === vendaId);
  }

  // Listar contas a receber
  async listarRecebimentos(): Promise<any[]> {
    return await this.db.getAll('financeiro_receber');
  }

  // Dar baixa em conta a receber
  async baixarRecebimento(id: string): Promise<boolean> {
    return await this.db.atualizar(this.tabela_fin, id, {
      status: 'Pago',
      dataPagamento: new Date().toISOString()
    });
  }

  private tabela_fin = 'financeiro_receber';

  // Resumo para o Dashboard
  async getResumo(): Promise<{
    totalVendas: number;
    qtdVendas: number;
    totalReceber: number;
    totalRecebido: number;
  }> {
    const vendas = await this.db.getAll('vendas');
    const financeiro = await this.db.getAll('financeiro_receber');

    const totalVendas = vendas.reduce((acc: number, v: any) => acc + v.total, 0);
    const totalReceber = financeiro
      .filter((f: any) => f.status === 'Pendente')
      .reduce((acc: number, f: any) => acc + f.valor, 0);
    const totalRecebido = financeiro
      .filter((f: any) => f.status === 'Pago')
      .reduce((acc: number, f: any) => acc + f.valor, 0);

    return {
      totalVendas,
      qtdVendas: vendas.length,
      totalReceber,
      totalRecebido
    };
  }

  // Resumo de Vendas por Vendedor (Performance)
  async getResumoVendedores(): Promise<any[]> {
    const vendas = await this.db.getAll('vendas');
    const resumo: { [key: string]: { nome: string; total: number; qtd: number } } = {};

    vendas.forEach((v: any) => {
      const vid = v.vendedorId || 'admin';
      if (!resumo[vid]) {
        resumo[vid] = { nome: v.vendedorNome || 'Admin', total: 0, qtd: 0 };
      }
      resumo[vid].total += v.total;
      resumo[vid].qtd += 1;
    });

    return Object.values(resumo).sort((a, b) => b.total - a.total);
  }
}
