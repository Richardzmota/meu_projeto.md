import { Component, OnInit } from '@angular/core';
import { ClientService } from '../../services/client.service';
import { AlertController, ToastController, ModalController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: false
})
export class ClientesPage implements OnInit {
  clientes: any[] = [];
  mostrarFormulario = false;
  
  // Modelo para o formulário
  clienteAtual: any = {
    nome: '',
    tipoDocumento: 'cpf',
    cpf: '',
    email: '',
    telefone: '',
    endereco: ''
  };
  
  editandoId: string | null = null;

  constructor(
    private clientService: ClientService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    public authService: AuthService
  ) {}

  get perfil(): string {
    return this.authService.usuarioLogado?.perfil || '';
  }

  ngOnInit() {
    this.carregarClientes();
  }

  async carregarClientes() {
    this.clientes = await this.clientService.listar();
  }

  novoCliente() {
    this.mostrarFormulario = true;
    this.editandoId = null;
    this.clienteAtual = { nome: '', tipoDocumento: 'cpf', cpf: '', email: '', telefone: '', endereco: '' };
  }

  editarCliente(cliente: any) {
    this.mostrarFormulario = true;
    this.editandoId = cliente.id;
    this.clienteAtual = { ...cliente };
  }

  cancelarFormulario() {
    this.mostrarFormulario = false;
  }

  async salvarCliente() {
    if (!this.clienteAtual.nome || !this.clienteAtual.cpf) {
      const docLabel = this.clienteAtual.tipoDocumento === 'cnpj' ? 'CNPJ' : 'CPF';
      this.mostrarToast(`Nome e ${docLabel} são obrigatórios`, 'warning');
      return;
    }

    if (this.editandoId) {
      const res = await this.clientService.atualizar(this.editandoId, this.clienteAtual);
      if (res.sucesso) {
        this.mostrarToast(res.mensagem, 'success');
        this.mostrarFormulario = false;
        this.carregarClientes();
      } else {
        this.mostrarToast(res.mensagem, 'danger');
      }
    } else {
      const res = await this.clientService.cadastrar(this.clienteAtual);
      if (res.sucesso) {
        this.mostrarToast(res.mensagem, 'success');
        this.mostrarFormulario = false;
        this.carregarClientes();
      } else {
        this.mostrarToast(res.mensagem, 'danger');
      }
    }
  }

  async confirmarExclusao(id: string) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar Exclusão',
      message: 'Tem certeza que deseja excluir este cliente?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Excluir', 
          role: 'destructive',
          handler: () => {
            this.excluirCliente(id);
          }
        }
      ]
    });
    await alert.present();
  }

  async excluirCliente(id: string) {
    const sucesso = await this.clientService.remover(id);
    if (sucesso) {
      this.mostrarToast('Cliente excluído com sucesso', 'success');
      this.carregarClientes();
    } else {
      this.mostrarToast('Erro ao excluir cliente', 'danger');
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
