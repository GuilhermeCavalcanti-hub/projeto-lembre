import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Painel } from './paginas/painel/painel';
import { Compromissos } from './paginas/compromissos/compromissos';
import { Categorias } from './paginas/categorias/categorias';
import { Tarefas } from './paginas/tarefas/tarefas';
import { Perfil } from './paginas/perfil/perfil';
import { Login } from './paginas/login/login';
import { Cadastro } from './paginas/cadastro/cadastro';


import { authGuard } from './guards/auth.guard';

const routes: Routes = [

    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },

    {
        path: 'login',
        component: Login
    },

    {
        path: 'cadastro',
        component: Cadastro
    },

    {
        path: 'painel',
        component: Painel,
        canActivate: [authGuard]
    },

    {
        path: 'compromissos',
        component: Compromissos,
        canActivate: [authGuard]
    },

    {
        path: 'categorias',
        component: Categorias,
        canActivate: [authGuard]
    },

    {
        path: 'tarefas',
        component: Tarefas,
        canActivate: [authGuard]
    },

    {
        path: 'perfil',
        component: Perfil,
        canActivate: [authGuard]
    },

    {
        path: '**',
        redirectTo: 'login'
    }

];

@NgModule({

    imports: [
        RouterModule.forRoot(routes)
    ],

    exports: [
        RouterModule
    ]

})
export class AppRoutingModule {}