import { Component, ChangeDetectorRef } from '@angular/core';
import { Usuario } from '../../modelos/usuario.model';
import { ApiService } from '../../servicos/api.service';
import { AuthService } from '../../servicos/auth.service';
import { NotificacaoService } from '../../servicos/notificacao.service';
import { ConfirmacaoService } from '../../servicos/confirmacao.service';

@Component({
    selector: 'app-perfil',
    standalone: false,
    templateUrl: './perfil.html',
    styleUrl: './perfil.css'
})

export class Perfil {

    usuario: Usuario | null = null;

    nome = '';
    email = '';
    mensagem = '';

    constructor(
        private api: ApiService,
        private auth: AuthService,
        private cdr: ChangeDetectorRef,
        private notificacao: NotificacaoService,
        private confirmacao: ConfirmacaoService
    ) {
        this.carregar();
    }

    carregar(): void {

        this.api.listar<Usuario>('usuarios').subscribe({

            next: dados => {

                this.usuario = dados[0] ?? null;
                this.nome = this.usuario?.nome ?? '';
                this.email = this.usuario?.email ?? '';

                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });

    }

    salvar(): void {

        if (!this.usuario) {
            return;
        }

        if (!this.nome.trim() || !this.email.trim()) {

            this.notificacao.aviso(
                'Preencha todos os campos obrigatórios.'
            );

            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {

            this.notificacao.aviso(
                'Informe um e-mail válido.'
            );

            return;
        }

        const dados = {
            nome: this.nome.trim(),
            email: this.email.trim()
        };

        this.api.editar(
            'usuarios',
            this.usuario.id,
            dados
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Perfil atualizado com sucesso!'
                );

                this.carregar();
                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });

    }

    cancelar(): void {

        this.nome = this.usuario?.nome ?? '';
        this.email = this.usuario?.email ?? '';
        this.mensagem = '';

    }

    excluirConta(): void {

        if (!this.usuario) {
            return;
        }

        const id = this.usuario.id;

        this.confirmacao.abrir(

            'Excluir conta?',

            'Tem certeza de que deseja excluir sua conta? Essa ação é permanente e não poderá ser desfeita.'

        ).subscribe(confirmado => {

            if (!confirmado) {
                return;
            }

            this.api.excluir(
                'usuarios',
                id
            ).subscribe({

                next: () => {

                    this.notificacao.sucesso(
                        'Conta excluída com sucesso!'
                    );

                    this.auth.sair();

                },

                error: erro => this.api.tratarErro(erro)

            });

        });

    }

}