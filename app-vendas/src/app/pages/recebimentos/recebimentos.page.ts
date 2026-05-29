import { Component, OnInit } from '@angular/core';
import { SalesService } from '../../services/sales.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-recebimentos',
  templateUrl: './recebimentos.page.html',
  styleUrls: ['./recebimentos.page.scss'],
  standalone: false
})
export class RecebimentosPage implements OnInit {
  recebimentos: any[] = [];

  constructor(
    private salesService: SalesService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.carregarRecebimentos();
  }

  async carregarRecebimentos() {
    this.recebimentos = await this.salesService.listarRecebimentos();
    // Ordenar: Pendentes primeiro, depois por data mais antiga
    this.recebimentos.sort((a, b) => {
      if (a.status === 'Pendente' && b.status === 'Pago') return -1;
      if (a.status === 'Pago' && b.status === 'Pendente') return 1;
      return new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime();
    });
  }

  async confirmarBaixa(recebimento: any) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar Recebimento',
      message: `Cliente: ${recebimento.clienteNome}<br>Valor: R$ ${recebimento.valor.toFixed(2)}<br><br>Deseja dar baixa neste título?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Confirmar', 
          handler: () => {
            this.executarBaixa(recebimento.id);
          }
        }
      ]
    });
    await alert.present();
  }

  async executarBaixa(id: string) {
    const sucesso = await this.salesService.baixarRecebimento(id);
    if (sucesso) {
      this.mostrarToast('Baixa realizada com sucesso!', 'success');
      this.carregarRecebimentos();
    } else {
      this.mostrarToast('Erro ao realizar baixa', 'danger');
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

  // Verifica se a conta está atrasada
  isAtrasado(dataVencimento: string): boolean {
    return new Date(dataVencimento).getTime() < new Date().getTime();
  }
}
