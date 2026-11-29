import {
    Component,
    ChangeDetectorRef
} from '@angular/core';

import { Router } from '@angular/router';
import { AuthService } from '../../servicos/auth.service';
import { NotificacaoService } from '../../servicos/notificacao.service';

@Component({
    selector: 'app-login',
    standalone: false,
    templateUrl: './login.html'
})

export class Login {

    email = '';
    senha = '';

    mostrarSenha = false;
    carregando = false;

    mensagem = '';

    constructor(
        private notificacao: NotificacaoService,
        private auth: AuthService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) {}

    entrar(): void {

        this.mensagem = '';

        if (!this.email.trim() || !this.senha) {

            this.notificacao.aviso(
                'Informe o e-mail e a senha.'
            );

            return;

        }

        if (this.carregando) {
            return;
        }

        this.carregando = true;

        this.auth.login(
            this.email.trim(),
            this.senha
        ).subscribe({

            next: () => {

                this.carregando = false;

                this.notificacao.sucesso(
                    'Login realizado com sucesso!'
                );

                this.router.navigate(['/painel']);
                this.cdr.markForCheck();

            },

            error: erro => {

                this.carregando = false;

                this.notificacao.erro(
                    erro.error?.mensagem ||
                    'Não foi possível realizar o login.'
                );

                this.cdr.markForCheck();

            }

        });

    }

}