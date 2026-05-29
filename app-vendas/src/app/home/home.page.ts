import { Component, OnInit } from '@angular/core';
import { SalesService } from '../services/sales.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  resumo = {
    totalVendas: 0,
    qtdVendas: 0,
    totalReceber: 0,
    totalRecebido: 0
  };

  resumoVendedores: any[] = [];
  nomeUsuario = '';

  constructor(
    private salesService: SalesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    // Carrega info inicial
  }

  async ionViewWillEnter() {
    // Atualiza os dados sempre que a tela ganha foco
    this.resumo = await this.salesService.getResumo();
    this.resumoVendedores = await this.salesService.getResumoVendedores();
    if (this.authService.usuarioLogado) {
      this.nomeUsuario = this.authService.usuarioLogado.nome;
    }
  }
}
