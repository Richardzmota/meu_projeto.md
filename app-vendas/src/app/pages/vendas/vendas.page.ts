import { Component, OnInit } from '@angular/core';
import { ClientService } from '../../services/client.service';
import { ProductService } from '../../services/product.service';
import { SalesService } from '../../services/sales.service';
import { AuthService } from '../../services/auth.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-vendas',
  templateUrl: './vendas.page.html',
  styleUrls: ['./vendas.page.scss'],
  standalone: false
})
export class VendasPage implements OnInit {
  
  // Dados base
  clientes: any[] = [];
  produtos: any[] = [];
  historicoVendas: any[] = [];

  // Estado da Venda
  modoPDV = false;
  clienteSelecionado: any = null;
  carrinho: any[] = [];
  
  // Produto atual sendo adicionado
  produtoAddId: string = '';
  quantidadeAdd: number = 1;

  constructor(
    private clientService: ClientService,
    private productService: ProductService,
    private salesService: SalesService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.carregarDadosBase();
  }

  async carregarDadosBase() {
    this.clientes = await this.clientService.listar();
    this.produtos = await this.productService.listar();
    this.historicoVendas = await this.salesService.listarVendas();
  }

  iniciarVenda() {
    this.modoPDV = true;
    this.clienteSelecionado = null;
    this.carrinho = [];
    this.produtoAddId = '';
    this.quantidadeAdd = 1;
  }

  cancelarVenda() {
    this.modoPDV = false;
  }

  adicionarItem() {
    if (!this.produtoAddId) {
      this.mostrarToast('Selecione um produto', 'warning');
      return;
    }
    if (this.quantidadeAdd <= 0) {
      this.mostrarToast('Quantidade deve ser maior que zero', 'warning');
      return;
    }

    const produto = this.produtos.find(p => p.id === this.produtoAddId);
    if (!produto) return;

    if (produto.estoque < this.quantidadeAdd) {
      this.mostrarToast(`Estoque insuficiente. Disponível: ${produto.estoque}`, 'danger');
      return;
    }

    const itemExistente = this.carrinho.find(i => i.produtoId === produto.id);
    if (itemExistente) {
      if ((itemExistente.quantidade + this.quantidadeAdd) > produto.estoque) {
        this.mostrarToast(`Estoque insuficiente. Disponível: ${produto.estoque}`, 'danger');
        return;
      }
      itemExistente.quantidade += this.quantidadeAdd;
    } else {
      this.carrinho.push({
        produtoId: produto.id,
        produtoNome: produto.nome,
        precoUnitario: produto.preco,
        quantidade: this.quantidadeAdd
      });
    }

    this.produtoAddId = '';
    this.quantidadeAdd = 1;
  }

  removerItem(index: number) {
    this.carrinho.splice(index, 1);
  }

  get totalVenda() {
    return this.carrinho.reduce((acc, item) => acc + (item.quantidade * item.precoUnitario), 0);
  }

  async confirmarVenda() {
    if (!this.clienteSelecionado) {
      this.mostrarToast('Selecione um cliente', 'warning');
      return;
    }
    if (this.carrinho.length === 0) {
      this.mostrarToast('Adicione itens ao carrinho', 'warning');
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Finalizar Venda',
      message: `Total: R$ ${this.totalVenda.toFixed(2)}<br><br>Confirma a venda?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Confirmar', 
          handler: () => {
            this.executarVenda();
          }
        }
      ]
    });
    await alert.present();
  }

  async executarVenda() {
    const vendedor = this.authService.usuarioLogado;
    const res = await this.salesService.finalizarVenda(
      this.clienteSelecionado.id,
      this.clienteSelecionado.nome,
      this.carrinho,
      vendedor.id,
      vendedor.nome
    );

    if (res.sucesso) {
      this.mostrarToast(res.mensagem, 'success');
      this.modoPDV = false;
      this.carregarDadosBase(); // recarrega historico e estoque
    } else {
      this.mostrarToast(res.mensagem, 'danger');
    }
  }

  async mostrarToast(mensagem: string, cor: string) {
    const toast = await this.toastCtrl.create({
      message: mensagem,
      duration: 3000,
      color: cor,
      position: 'bottom'
    });
    toast.present();
  }
}
