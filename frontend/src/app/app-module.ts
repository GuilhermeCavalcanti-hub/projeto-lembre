import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { authInterceptor } from './interceptors/auth.interceptor';

import { App } from './app';
import { AppRoutingModule } from './app-routing-module';

// Layout

import { MenuLateral } from './layout/menu-lateral/menu-lateral';
import { Cabecalho } from './layout/cabecalho/cabecalho';

// Páginas

import { Painel } from './paginas/painel/painel';
import { Compromissos } from './paginas/compromissos/compromissos';
import { Categorias } from './paginas/categorias/categorias';
import { Tarefas } from './paginas/tarefas/tarefas';
import { Perfil } from './paginas/perfil/perfil';
import { Login } from './paginas/login/login';
import { Cadastro } from './paginas/cadastro/cadastro';

// Angular Material

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Confirmacao } from './confirmacao/confirmacao';

@NgModule({
  declarations: [
    App,
    MenuLateral,
    Cabecalho,
    Painel,
    Compromissos,
    Categorias,
    Tarefas,
    Perfil,
    Login,
    Cadastro,
    Confirmacao,
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,

    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatListModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatSnackBarModule,
    MatChipsModule,
    MatDividerModule,
  ],

providers: [
    provideHttpClient(
        withInterceptors([authInterceptor])
    )
],

  bootstrap: [App],
})
export class AppModule {}
