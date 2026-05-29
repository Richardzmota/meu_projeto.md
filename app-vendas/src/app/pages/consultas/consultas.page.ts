import { Component, OnInit } from '@angular/core';
import { ClientService } from '../../services/client.service';
import { SalesService } from '../../services/sales.service';

@Component({
  selector: 'app-consultas',
  templateUrl: './consultas.page.html',
  styleUrls: ['./consultas.page.scss'],
  standalone: false
})
export class ConsultasPage implements OnInit {
  tipoConsulta: 'clientes' | 'vendas' = 'vendas';
  
  // Dados Originais
  clientes: any[] = [];
  vendas: any[] = [];
  
  // Dados Filtrados
  resultados: any[] = [];
  termoBusca: string = '';

  constructor(
    private clientService: ClientService,
    private salesService: SalesService
  ) {}

  ngOnInit() {
    this.carregarDados();
  }

  async carregarDados() {
    this.clientes = await this.clientService.listar();
    this.vendas = await this.salesService.listarVendas();
    this.aplicarFiltro();
  }

  trocarTipoConsulta(event: any) {
    this.tipoConsulta = event.detail.value;
    this.termoBusca = '';
    this.aplicarFiltro();
  }

  aplicarFiltro() {
    const termo = this.termoBusca.toLowerCase().trim();

    if (this.tipoConsulta === 'clientes') {
      if (!termo) {
        this.resultados = this.clientes;
      } else {
        this.resultados = this.clientes.filter(c => 
          c.nome.toLowerCase().includes(termo) || 
          c.cpf.includes(termo)
        );
      }
    } else {
      if (!termo) {
        this.resultados = this.vendas.slice().reverse(); // Mais recentes primeiro
      } else {
        this.resultados = this.vendas.filter(v => 
          v.clienteNome.toLowerCase().includes(termo) ||
          v.id.toLowerCase().includes(termo)
        ).reverse();
      }
    }
  }

  // Utilitário para formatar CPF na tela
  formatarCPF(cpf: string): string {
    if (!cpf) return '';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
}
