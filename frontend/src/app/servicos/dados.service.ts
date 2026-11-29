import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DadosService {

  constructor() {}

  listar<T>(chave: string): T[] {
    const dados = localStorage.getItem(chave);

    if (dados) {
      return JSON.parse(dados);
    }

    return [];
  }

  salvar<T>(chave: string, dados: T[]): void {
    localStorage.setItem(chave, JSON.stringify(dados));
  }

  gerarId(): number {
    return Date.now();
  }

}