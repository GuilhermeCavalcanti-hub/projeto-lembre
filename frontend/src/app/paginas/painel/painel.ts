import { Component } from '@angular/core';

@Component({
  selector: 'app-painel',
  standalone: false,
  templateUrl: './painel.html',
  styleUrl: './painel.css'
})
export class Painel {

  compromissos = [
    {
      titulo: 'Trabalho da faculdade',
      data: '30/11/2026',
      horario: '19:00'
    },
    {
      titulo: 'Reunião',
      data: '01/12/2026',
      horario: '14:00'
    }
  ];

  tarefas = [
    {
      titulo: 'Finalizar trabalho',
      concluida: false
    },
    {
      titulo: 'Estudar para a prova',
      concluida: false
    }
  ];

  get totalCompromissos() {
    return this.compromissos.length;
  }

  get tarefasPendentes() {
    return this.tarefas.filter(t => !t.concluida).length;
  }

  get tarefasConcluidas() {
    return this.tarefas.filter(t => t.concluida).length;
  }

}