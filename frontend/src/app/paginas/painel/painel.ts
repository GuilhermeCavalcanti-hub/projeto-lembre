import { Component, ChangeDetectorRef } from '@angular/core';

import { Compromisso } from '../../modelos/compromisso.model';
import { Tarefa } from '../../modelos/tarefa.model';
import { Categoria } from '../../modelos/categoria.model';
import { Usuario } from '../../modelos/usuario.model';

import { ApiService } from '../../servicos/api.service';

@Component({
    selector: 'app-painel',
    standalone: false,
    templateUrl: './painel.html',
    styleUrl: './painel.scss'
})

export class Painel {

    compromissos: Compromisso[] = [];
    tarefas: Tarefa[] = [];
    categorias: Categoria[] = [];

    nomeUsuario = 'Usuário';

    hoje = new Date();

    constructor(
        private api: ApiService,
        private cdr: ChangeDetectorRef
    ) {
        this.carregar();
    }

    carregar(): void {



        this.api.listar<Usuario>('usuarios').subscribe({

            next: dados => {

                const usuario = dados[0];

                this.nomeUsuario =
                    usuario?.nome.split(' ')[0] || 'Usuário';

                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });



        this.api.listar<Compromisso>('compromissos').subscribe({

            next: dados => {

                this.compromissos = dados;
                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });

       

        this.api.listar<Tarefa>('tarefas').subscribe({

            next: dados => {

                this.tarefas = dados;
                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });

   

        this.api.listar<Categoria>('categorias').subscribe({

            next: dados => {

                this.categorias = dados;
                this.cdr.markForCheck();

            },

            error: erro => this.api.tratarErro(erro)

        });

    }



    get dataAtual(): string {

        return this.hoje.toLocaleDateString('pt-BR', {

            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'

        });

    }

    get dataHoje(): string {

        const ano = this.hoje.getFullYear();

        const mes = String(
            this.hoje.getMonth() + 1
        ).padStart(2, '0');

        const dia = String(
            this.hoje.getDate()
        ).padStart(2, '0');

        return `${ano}-${mes}-${dia}`;

    }


    get totalCompromissos(): number {

        return this.compromissos.length;

    }

    get tarefasPendentes(): number {

        return this.tarefas.filter(
            tarefa => !tarefa.concluida
        ).length;

    }

    get tarefasConcluidas(): number {

        return this.tarefas.filter(
            tarefa => tarefa.concluida
        ).length;

    }

    get progresso(): number {

        if (this.tarefas.length === 0) {
            return 0;
        }

        return Math.round(
            this.tarefasConcluidas /
            this.tarefas.length * 100
        );

    }



    get compromissosHoje(): Compromisso[] {

        return this.compromissos

            .filter(c => c.data === this.dataHoje)

            .sort((a, b) =>
                a.horario.localeCompare(b.horario)
            );

    }



    get proximosCompromissos(): Compromisso[] {

        return this.compromissos

            .filter(c => c.data > this.dataHoje)

            .sort((a, b) =>
                (a.data + a.horario).localeCompare(
                    b.data + b.horario
                )
            )

            .slice(0, 5);

    }



    get tarefasPainel(): Tarefa[] {

        return [...this.tarefas]

            .sort((a, b) =>

                Number(a.concluida) -
                Number(b.concluida) ||

                a.prazo.localeCompare(b.prazo)

            )

            .slice(0, 5);

    }



    get tarefasAtrasadas(): number {

        return this.tarefas.filter(
            tarefa => this.estaAtrasada(tarefa)
        ).length;

    }

    estaAtrasada(tarefa: Tarefa): boolean {

        return !tarefa.concluida &&
            tarefa.prazo < this.dataHoje;

    }



    nomeCategoria(id: number): string {

        return this.categorias.find(
            categoria => categoria.id === id
        )?.nome ?? 'Sem categoria';

    }



    corCategoria(id: number): string {

        return this.categorias.find(
            categoria => categoria.id === id
        )?.cor ?? '#cccccc';

    }



    formatarData(data: string): string {

        return data.split('-').reverse().join('/');

    }



    alterarStatus(tarefa: Tarefa): void {

        this.api.alterarStatus(
            tarefa.id,
            !tarefa.concluida
        ).subscribe({

            next: () => this.carregar(),

            error: erro => {

                this.api.tratarErro(erro);
                this.carregar();

            }

        });

    }

}