import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Painel } from './paginas/painel/painel';
import { Compromissos } from './paginas/compromissos/compromissos';
import { Categorias } from './paginas/categorias/categorias';
import { Tarefas } from './paginas/tarefas/tarefas';
import { Perfil } from './paginas/perfil/perfil';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'painel',
    pathMatch: 'full'
  },
  {
    path: 'painel',
    component: Painel
  },
  {
    path: 'compromissos',
    component: Compromissos
  },
  {
    path: 'categorias',
    component: Categorias
  },
  {
    path: 'tarefas',
    component: Tarefas
  },
  {
    path: 'perfil',
    component: Perfil
  },
  {
    path: '**',
    redirectTo: 'painel'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}