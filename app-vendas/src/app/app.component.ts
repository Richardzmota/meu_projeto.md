import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  public appPages = [
    { title: 'Dashboard', url: '/home', icon: 'grid' },
    { title: 'Vendas (PDV)', url: '/vendas', icon: 'cart' },
    { title: 'Contas a Receber', url: '/recebimentos', icon: 'wallet' },
    { title: 'Clientes', url: '/clientes', icon: 'people' },
    { title: 'Produtos', url: '/produtos', icon: 'cube' },
    { title: 'Consultas', url: '/consultas', icon: 'search' },
  ];

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  get perfil(): string {
    return this.authService.usuarioLogado?.perfil || '';
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}
