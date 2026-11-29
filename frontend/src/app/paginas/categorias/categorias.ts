import { Component } from '@angular/core';
import { Categoria } from '../../modelos/categoria.model';
import { DadosService } from '../../servicos/dados.service';

@Component({
  selector: 'app-categorias',
  standalone: false,
  templateUrl: './categorias.html',
  styleUrl: './categorias.scss'
})
export class Categorias {

  categorias: Categoria[] = [];

  nome = '';
  cor = '#9275bf';
  idEdicao: number | null = null;

  constructor(private dados: DadosService) {
    this.categorias = this.dados.listar<Categoria>('categorias');
  }

  salvar(): void {

    if (!this.nome.trim()) {
      alert('Informe o nome da categoria.');
      return;
    }

    if (this.idEdicao !== null) {

      this.categorias = this.categorias.map(categoria =>
        categoria.id === this.idEdicao
          ? {
              ...categoria,
              nome: this.nome.trim(),
              cor: this.cor
            }
          : categoria
      );

    } else {

      this.categorias.push({
        id: this.dados.gerarId(),
        nome: this.nome.trim(),
        cor: this.cor,
        usuarioId: 1
      });

    }

    this.dados.salvar('categorias', this.categorias);
    this.limpar();
  }

  editar(categoria: Categoria): void {
    this.idEdicao = categoria.id;
    this.nome = categoria.nome;
    this.cor = categoria.cor;
  }

  excluir(id: number): void {

    if (confirm('Deseja excluir esta categoria?')) {

      this.categorias = this.categorias.filter(
        categoria => categoria.id !== id
      );

      this.dados.salvar('categorias', this.categorias);

      if (this.idEdicao === id) {
        this.limpar();
      }
    }
  }

  limpar(): void {
    this.nome = '';
    this.cor = '#9275bf';
    this.idEdicao = null;
  }

}