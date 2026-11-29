import { Component, ChangeDetectorRef } from '@angular/core';
import { NotificacaoService } from '../../servicos/notificacao.service';
import { ConfirmacaoService } from '../../servicos/confirmacao.service';
import { Categoria } from '../../modelos/categoria.model';
import { Compromisso } from '../../modelos/compromisso.model';
import { ApiService } from '../../servicos/api.service';

@Component({
    selector: 'app-categorias',
    standalone: false,
    templateUrl: './categorias.html'
})
export class Categorias {

    categorias: Categoria[] = [];
    compromissos: Compromisso[] = [];

    nome = '';
    cor = '#9275bf';

    idEdicao: number | null = null;

    pesquisa = '';

    cores = [
        '#9275bf',
        '#7e9fbe',
        '#8eb59a',
        '#d5a36c',
        '#d38d9e',
        '#aaaaaa',
        '#c96b6b',
        '#69a9a5'
    ];

   constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private notificacao: NotificacaoService,
    private confirmacao: ConfirmacaoService
) {
    this.carregar();
}
    carregar(): void {

        this.api.listar<Categoria>('categorias').subscribe({

            next: dados => {
                this.categorias = dados;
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

    get totalCategorias(): number {
        return this.categorias.length;
    }

    get categoriasFiltradas(): Categoria[] {

        const texto = this.pesquisa.toLowerCase().trim();

        return this.categorias
            .filter(categoria =>
                categoria.nome.toLowerCase().includes(texto)
            )
            .sort((a, b) =>
                a.nome.localeCompare(b.nome, 'pt-BR')
            );
    }

    quantidadeCompromissos(id: number): number {

        return this.compromissos.filter(
            compromisso => compromisso.categoriaId === id
        ).length;

    }

    selecionarCor(cor: string): void {
        this.cor = cor;
    }

    novaCategoria(): void {

        this.limpar();

        document.getElementById('formulario-categoria')
            ?.scrollIntoView({ behavior: 'smooth' });

    }

    salvar(): void {

    if (!this.nome.trim() || !this.cor) {

        this.notificacao.aviso(
            'Preencha todos os campos obrigatórios.'
        );

        return;
    }

    const dados = {
        nome: this.nome.trim(),
        cor: this.cor
    };

    if (this.idEdicao !== null) {

        this.api.editar(
            'categorias',
            this.idEdicao,
            dados
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Categoria atualizada com sucesso!'
                );

                this.limpar();
                this.carregar();

            },

            error: erro => this.api.tratarErro(erro)

        });

    } else {

        this.api.cadastrar(
            'categorias',
            dados
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Categoria cadastrada com sucesso!'
                );

                this.limpar();
                this.carregar();

            },

            error: erro => this.api.tratarErro(erro)

        });

    }

}

    editar(categoria: Categoria): void {

        this.idEdicao = categoria.id;
        this.nome = categoria.nome;
        this.cor = categoria.cor;

        document.getElementById('formulario-categoria')
            ?.scrollIntoView({ behavior: 'smooth' });

    }

   excluir(id: number): void {

    this.confirmacao.abrir(

        'Excluir categoria?',

        'Tem certeza de que deseja excluir esta categoria? Essa ação não poderá ser desfeita.'

    ).subscribe(confirmado => {

        if (!confirmado) {
            return;
        }

        this.api.excluir(
            'categorias',
            id
        ).subscribe({

            next: () => {

                this.notificacao.sucesso(
                    'Categoria excluída com sucesso!'
                );

                this.carregar();

            },

            error: erro => this.api.tratarErro(erro)

        });

    });

}

    limpar(): void {

        this.nome = '';
        this.cor = '#9275bf';
        this.idEdicao = null;

    }
}