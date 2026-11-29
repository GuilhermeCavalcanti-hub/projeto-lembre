import { Component } from '@angular/core';
import { AuthService } from '../../servicos/auth.service';

@Component({

    selector: 'app-menu-lateral',
    standalone: false,
    templateUrl: './menu-lateral.html',
    styleUrl: './menu-lateral.css'

})
export class MenuLateral {

    constructor(
        private auth: AuthService
    ) {}

    sair(): void {

        if (confirm('Deseja sair da sua conta?')) {

            this.auth.sair();

        }
    }
}