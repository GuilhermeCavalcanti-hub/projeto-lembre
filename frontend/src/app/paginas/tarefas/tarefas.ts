import {
    Component,
    ChangeDetectorRef
} from '@angular/core';

import { NotificacaoService } from '../../servicos/notificacao.service';
import { ConfirmacaoService } from '../../servicos/confirmacao.service';
import { Tarefa } from '../../modelos/tarefa.model';
import { Compromisso } from '../../modelos/compromisso.model';
import { ApiService } from '../../servicos/api.service';

@Component({
    selector: 'app-tarefas',
    standalone: false,
    templateUrl: './tarefas.html',
    styleUrl: './tarefas.css'
})
export class Tarefas {

    tarefas: Tarefa[] = [];
    compromissos: Compromisso[] = [];

    titulo = '';
    prazo = '';

    prioridade: 'Baixa' | 'Média' | 'Alta' = 'Média';

    compromissoId: number | null = null;
    idEdicao: number | null = null;

    pesquisa = '';
    filtroStatus = 'Todas';
    filtroPrioridade = 'Todas';

    constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private notificacao: NotificacaoService,
    private confirmacao: ConfirmacaoService
    ) {
    this.carregar();
    }

    carregar(): void {

        this.api.listar<Tarefa>('tarefas').subscribe({

            next: dados => {
                this.tarefas = dados;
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
    }

    get totalTarefas(): number {
        return this.tarefas.length;
    }

    get pendentes(): number {
        return this.tarefas.filter(t => !t.concluida).length;
    }

    get concluidas(): number {
        return this.tarefas.filter(t => t.concluida).length;
    }

    get dataHoje(): string {

        const hoje = new Date();

        const ano = hoje.getFullYear();

        const mes = String(
            hoje.getMonth() + 1
        ).padStart(2, '0');

        const dia = String(
            hoje.getDate()
        ).padStart(2, '0');

        return `${ano}-${mes}-${dia}`;
    }

    estaAtrasada(tarefa: Tarefa): boolean {

        return !tarefa.concluida
            && tarefa.prazo < this.dataHoje;

    }

    get tarefasFiltradas(): Tarefa[] {

        const texto = this.pesquisa.toLowerCase().trim();

        return this.tarefas.filter(tarefa => {

            const pesquisaValida =
                tarefa.titulo.toLowerCase().includes(texto);

            const statusValido =
                this.filtroStatus === 'Todas'
                || (
                    this.filtroStatus === 'Pendentes'
                    && !tarefa.concluida
                )
                || (
                    this.filtroStatus === 'Concluídas'
                    && tarefa.concluida
                )
                || (
                    this.filtroStatus === 'Atrasadas'
                    && this.estaAtrasada(tarefa)
                );

            const prioridadeValida =
                this.filtroPrioridade === 'Todas'
                || tarefa.prioridade === this.filtroPrioridade;

            return pesquisaValida
                && statusValido
                && prioridadeValida;

        }).sort((a, b) => {

            return Number(a.concluida)
                - Number(b.concluida)
                || a.prazo.localeCompare(b.prazo);

        });
    }

    novaTarefa(): void {

        this.limpar();

        this.prazo = this.dataHoje;

        document.getElementById('formulario-tarefa')
            ?.scrollIntoView({ behavior: 'smooth' });

    }

salvar(): void {

    if (!this.titulo.trim() || !this.prazo) {

        this.notificacao.aviso(
            'Preencha todos os campos obrigatórios.'
        );

        return;
    }

    const tarefaAnterior = this.tarefas.find(
        tarefa => tarefa.id === this.idEdicao
    );

    const dados = {
        titulo: this.titulo.trim(),
        prazo: this.prazo,
        prioridade: this.prioridade,
        compromissoId: this.compromissoId
            ? Number(this.compromissoId)
            : null,
        concluida: tarefaAnterior?.concluida ?? false
    };

    if (this.idEdicao !== null) {

        this.api.editar(
            'tarefas',
            this.idEdicao,
            dados
        ).subscribe({

            next: () => {
                this.notificacao.sucesso(
                    'Tarefa atualizada com sucesso!'
                );

                this.limpar();
                this.carregar();
            },

            error: erro => this.api.tratarErro(erro)

        });

    } else {

        this.api.cadastrar('tarefas', dados).subscribe({

            next: () => {
                this.notificacao.sucesso(
                    'Tarefa cadastrada com sucesso!'
                );

                this.limpar();
                this.carregar();
            },

            error: erro => this.api.tratarErro(erro)

        });

    }

}

    editar(tarefa: Tarefa): void {

        this.idEdicao = tarefa.id;
        this.titulo = tarefa.titulo;
        this.prazo = tarefa.prazo;
        this.prioridade = tarefa.prioridade;
        this.compromissoId = tarefa.compromissoId ?? null;

        document.getElementById('formulario-tarefa')
            ?.scrollIntoView({ behavior: 'smooth' });

    }

excluir(id: number): void {

    this.confirmacao.abrir(
        'Excluir tarefa?',
        'Tem certeza de que deseja excluir esta tarefa? Essa ação não poderá ser desfeita.'
    ).subscribe(confirmado => {

        if (!confirmado) {
            return;
        }

        this.api.excluir('tarefas', id).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Tarefa excluída com sucesso!'
                );

                this.carregar();

            },

            error: erro => this.api.tratarErro(erro)

        });

    });

}
 alterarStatus(tarefa: Tarefa): void {

    const novoStatus = !tarefa.concluida;

    this.api.alterarStatus(
        tarefa.id,
        novoStatus
    ).subscribe({

        next: () => {

            if (novoStatus) {

                this.notificacao.sucesso(
                    'Tarefa concluída com sucesso!'
                );

            } else {

                this.notificacao.aviso(
                    'Tarefa marcada como pendente.'
                );

            }

            this.carregar();

        },

        error: erro => {

            this.api.tratarErro(erro);
            this.carregar();

        }

    });

}
    nomeCompromisso(id?: number | null): string {

        return this.compromissos.find(
            compromisso => compromisso.id === id
        )?.titulo ?? 'Sem compromisso';

    }

    formatarData(data: string): string {
        return data.split('-').reverse().join('/');
    }

    limpar(): void {

        this.titulo = '';
        this.prazo = '';
        this.prioridade = 'Média';
        this.compromissoId = null;
        this.idEdicao = null;

    }
}