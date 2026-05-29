import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  username = '';
  password = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async doLogin() {
    const success = await this.auth.login(this.username, this.password);
    if (success) {
      this.router.navigate(['/home'], { replaceUrl: true });
    } else {
      const toast = await this.toastCtrl.create({
        message: 'Credenciais inválidas. Tente: admin / admin',
        duration: 3000,
        color: 'danger',
        position: 'top'
      });
      toast.present();
    }
  }
}
