import { Component, signal } from '@angular/core';
import { Compromisso } from '../../modelos/compromisso.model';
import { Categoria } from '../../modelos/categoria.model';
import { ApiService } from '../../servicos/api.service';
import { NotificacaoService } from '../../servicos/notificacao.service';
import { ConfirmacaoService } from '../../servicos/confirmacao.service';

@Component({
    selector: 'app-compromissos',
    standalone: false,
    templateUrl: './compromissos.html',
    styleUrl: './compromissos.css'
})
export class Compromissos {

 private listaCompromissos = signal<Compromisso[]>([]);
private listaCategorias = signal<Categoria[]>([]);

get compromissos(): Compromisso[] {
    return this.listaCompromissos();
}

get categorias(): Categoria[] {
    return this.listaCategorias();
}

    titulo = '';
    descricao = '';
    data = '';
    horario = '';

    categoriaId: number | null = null;
    idEdicao: number | null = null;

    hoje = new Date();

    mesAtual = this.hoje.getMonth();
    anoAtual = this.hoje.getFullYear();

    diaSelecionado = this.hoje.getDate();

    meses = [
        'Janeiro', 'Fevereiro', 'Março',
        'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro',
        'Outubro', 'Novembro', 'Dezembro'
    ];

    diasSemana = [
        'Dom', 'Seg', 'Ter', 'Qua',
        'Qui', 'Sex', 'Sáb'
    ];


    pesquisa = '';
    filtroCategoria: number | null = null;

    constructor(
    private api: ApiService,
    private notificacao: NotificacaoService,
    private confirmacao: ConfirmacaoService
) {
    this.carregar();
}

carregar(): void {

    this.api.listar<Compromisso>('compromissos').subscribe({
        next: dados => {
            this.listaCompromissos.set(dados);
        },
        error: erro => this.api.tratarErro(erro)
    });

    this.api.listar<Categoria>('categorias').subscribe({
        next: dados => {
            this.listaCategorias.set(dados);
        },
        error: erro => this.api.tratarErro(erro)
    });

}


    get diasCalendario(): (number | null)[] {

        const primeiroDia = new Date(
            this.anoAtual,
            this.mesAtual,
            1
        ).getDay();

        const quantidadeDias = new Date(
            this.anoAtual,
            this.mesAtual + 1,
            0
        ).getDate();

        const dias: (number | null)[] = [];

        for (let i = 0; i < primeiroDia; i++) {
            dias.push(null);
        }

        for (let dia = 1; dia <= quantidadeDias; dia++) {
            dias.push(dia);
        }

        while (dias.length % 7 !== 0) {
            dias.push(null);
        }

        return dias;
    }

    mesAnterior(): void {
        this.mudarMes(-1);
    }

    proximoMes(): void {
        this.mudarMes(1);
    }

    mudarMes(valor: number): void {

        const novaData = new Date(
            this.anoAtual,
            this.mesAtual + valor,
            1
        );

        this.mesAtual = novaData.getMonth();
        this.anoAtual = novaData.getFullYear();
        this.diaSelecionado = 1;
    }

    voltarHoje(): void {

        this.hoje = new Date();

        this.mesAtual = this.hoje.getMonth();
        this.anoAtual = this.hoje.getFullYear();
        this.diaSelecionado = this.hoje.getDate();
    }

    selecionarDia(dia: number): void {
        this.diaSelecionado = dia;
    }

    ehHoje(dia: number): boolean {

        return dia === this.hoje.getDate()
            && this.mesAtual === this.hoje.getMonth()
            && this.anoAtual === this.hoje.getFullYear();
    }

    dataCalendario(dia: number): string {

        const mes = String(
            this.mesAtual + 1
        ).padStart(2, '0');

        const diaFormatado = String(dia).padStart(2, '0');

        return `${this.anoAtual}-${mes}-${diaFormatado}`;
    }

    compromissosDoDia(dia: number): Compromisso[] {

        return this.compromissos
            .filter(compromisso =>
                compromisso.data === this.dataCalendario(dia)
            )
            .sort((a, b) =>
                a.horario.localeCompare(b.horario)
            );
    }

    get compromissosSelecionados(): Compromisso[] {

        return this.compromissosDoDia(
            this.diaSelecionado
        );
    }

    get compromissosFiltrados(): Compromisso[] {

        const texto = this.pesquisa.toLowerCase().trim();

        return this.compromissos.filter(compromisso => {

            const correspondePesquisa =
                compromisso.titulo.toLowerCase().includes(texto)
                || (compromisso.descricao || '')
                    .toLowerCase().includes(texto);

            const correspondeCategoria =
                this.filtroCategoria === null
                || compromisso.categoriaId === this.filtroCategoria;

            return correspondePesquisa && correspondeCategoria;
        });
    }

    novoCompromisso(): void {

        this.limpar();

        this.data = this.dataCalendario(
            this.diaSelecionado
        );

        document.getElementById('formulario-compromisso')
            ?.scrollIntoView({ behavior: 'smooth' });
    }

    salvar(): void {

    if (
        !this.titulo.trim() ||
        !this.data ||
        !this.horario ||
        !this.categoriaId
    ) {

        this.notificacao.aviso(
            'Preencha todos os campos obrigatórios.'
        );

        return;
    }

    const dados = {
        titulo: this.titulo.trim(),
        descricao: this.descricao.trim(),
        data: this.data,
        horario: this.horario,
        categoriaId: Number(this.categoriaId)
    };

    const atualizarCalendario = () => {

        const [ano, mes, dia] = dados.data
            .split('-')
            .map(Number);

        this.anoAtual = ano;
        this.mesAtual = mes - 1;
        this.diaSelecionado = dia;

        this.limpar();
        this.carregar();

    };

    if (this.idEdicao !== null) {

        this.api.editar(
            'compromissos',
            this.idEdicao,
            dados
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Compromisso atualizado com sucesso!'
                );

                atualizarCalendario();

            },

            error: erro => this.api.tratarErro(erro)

        });

    } else {

        this.api.cadastrar(
            'compromissos',
            dados
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Compromisso cadastrado com sucesso!'
                );

                atualizarCalendario();

            },

            error: erro => this.api.tratarErro(erro)

        });

    }

}

// Concluir ou reabrir compromisso
alterarStatus(compromisso: Compromisso): void {

    const concluido = !compromisso.concluido;

    this.api.alterarStatusCompromisso(
        compromisso.id,
        concluido
    ).subscribe({

        next: () => {

            this.notificacao.sucesso(
                concluido
                    ? 'Compromisso concluído com sucesso!'
                    : 'Compromisso reaberto com sucesso!'
            );

            this.carregar();

        },

        error: erro => this.api.tratarErro(erro)

    });

}


formatarConclusao(data: string | null): string {

    if (!data) {
        return '';
    }

    const dataUTC = data.replace(' ', 'T');

    const dataCompleta = /Z$|[+-]\d{2}:\d{2}$/.test(dataUTC)
        ? dataUTC
        : dataUTC + 'Z';

    return new Date(dataCompleta).toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'short'
    });

}

    editar(compromisso: Compromisso): void {

        this.idEdicao = compromisso.id;
        this.titulo = compromisso.titulo;
        this.descricao = compromisso.descricao || '';
        this.data = compromisso.data;
        this.horario = compromisso.horario;
        this.categoriaId = compromisso.categoriaId;

        document.getElementById('formulario-compromisso')
            ?.scrollIntoView({ behavior: 'smooth' });
    }

    excluir(id: number): void {

    this.confirmacao.abrir(

        'Excluir compromisso?',

        'Tem certeza de que deseja excluir este compromisso? Essa ação não poderá ser desfeita.'

    ).subscribe(confirmado => {

        if (!confirmado) {
            return;
        }

        this.api.excluir(
            'compromissos',
            id
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Compromisso excluído com sucesso!'
                );

                this.carregar();

            },

            error: erro => this.api.tratarErro(erro)

        });

    });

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

    limpar(): void {

        this.titulo = '';
        this.descricao = '';
        this.data = '';
        this.horario = '';
        this.categoriaId = null;
        this.idEdicao = null;
    }
}