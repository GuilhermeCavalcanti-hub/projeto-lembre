import {
    Component,
    ChangeDetectorRef
} from '@angular/core';

import { Router } from '@angular/router';
import { AuthService } from '../../servicos/auth.service';
import { NotificacaoService } from '../../servicos/notificacao.service';

@Component({
    selector: 'app-cadastro',
    standalone: false,
    templateUrl: './cadastro.html'
})

export class Cadastro {

    nome = '';
    email = '';
    senha = '';
    confirmarSenha = '';

    mostrarSenha = false;
    carregando = false;

    mensagem = '';

    constructor(
        private auth: AuthService,
        private router: Router,
        private cdr: ChangeDetectorRef,
        private notificacao: NotificacaoService
    ) {}

    cadastrar(): void {

        if (this.carregando) {
            return;
        }

        this.mensagem = '';

        if (
            !this.nome.trim() ||
            !this.email.trim() ||
            !this.senha ||
            !this.confirmarSenha
        ) {

            this.notificacao.aviso(
                'Preencha todos os campos.'
            );

            return;

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            this.email.trim()
        )) {

            this.notificacao.aviso(
                'Informe um e-mail válido.'
            );

            return;

        }

        if (this.senha.length < 8) {

            this.notificacao.aviso(
                'A senha deve possuir pelo menos 8 caracteres.'
            );

            return;

        }

        if (this.senha !== this.confirmarSenha) {

            this.notificacao.aviso(
                'As senhas não coincidem.'
            );

            return;

        }

        this.carregando = true;

        this.auth.cadastrar(
            this.nome.trim(),
            this.email.trim(),
            this.senha
        ).subscribe({

            next: () => {

                this.carregando = false;

                this.notificacao.sucesso(
                    'Conta criada com sucesso!'
                );

                this.router.navigate(['/login']);

                this.cdr.markForCheck();

            },

            error: erro => {

                this.carregando = false;

                this.notificacao.erro(
                    erro.error?.mensagem ||
                    'Não foi possível criar a conta.'
                );

                this.cdr.markForCheck();

            }

        });

    }

}