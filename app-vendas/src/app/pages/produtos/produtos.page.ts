import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-produtos',
  templateUrl: './produtos.page.html',
  styleUrls: ['./produtos.page.scss'],
  standalone: false
})
export class ProdutosPage implements OnInit {
  produtos: any[] = [];
  mostrarFormulario = false;
  
  produtoAtual: any = {
    codigo: '',
    nome: '',
    descricao: '',
    preco: null,
    estoque: null
  };
  
  editandoId: string | null = null;

  constructor(
    private productService: ProductService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    public authService: AuthService
  ) {}

  get perfil(): string {
    return this.authService.usuarioLogado?.perfil || '';
  }

  ngOnInit() {
    this.carregarProdutos();
  }

  async carregarProdutos() {
    this.produtos = await this.productService.listar();
  }

  novoProduto() {
    this.mostrarFormulario = true;
    this.editandoId = null;
    this.produtoAtual = { codigo: '', nome: '', descricao: '', preco: null, estoque: null };
  }

  editarProduto(produto: any) {
    this.mostrarFormulario = true;
    this.editandoId = produto.id;
    this.produtoAtual = { ...produto };
  }

  cancelarFormulario() {
    this.mostrarFormulario = false;
  }

  async salvarProduto() {
    if (!this.produtoAtual.codigo || !this.produtoAtual.nome || this.produtoAtual.preco == null) {
      this.mostrarToast('Código, Nome e Preço são obrigatórios', 'warning');
      return;
    }

    if (this.editandoId) {
      const res = await this.productService.atualizar(this.editandoId, this.produtoAtual);
      if (res.sucesso) {
        this.mostrarToast(res.mensagem, 'success');
        this.mostrarFormulario = false;
        this.carregarProdutos();
      } else {
        this.mostrarToast(res.mensagem, 'danger');
      }
    } else {
      const res = await this.productService.cadastrar(this.produtoAtual);
      if (res.sucesso) {
        this.mostrarToast(res.mensagem, 'success');
        this.mostrarFormulario = false;
        this.carregarProdutos();
      } else {
        this.mostrarToast(res.mensagem, 'danger');
      }
    }
  }

  async confirmarExclusao(id: string) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar Exclusão',
      message: 'Tem certeza que deseja excluir este produto?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Excluir', 
          role: 'destructive',
          handler: () => {
            this.excluirProduto(id);
          }
        }
      ]
    });
    await alert.present();
  }

  async excluirProduto(id: string) {
    const sucesso = await this.productService.remover(id);
    if (sucesso) {
      this.mostrarToast('Produto excluído com sucesso', 'success');
      this.carregarProdutos();
    } else {
      this.mostrarToast('Erro ao excluir produto', 'danger');
    }
  }

  async mostrarToast(mensagem: string, cor: string) {
    const toast = await this.toastCtrl.create({
      message: mensagem,
      duration: 2000,
      color: cor,
      position: 'bottom'
    });
    toast.present();
  }
}
