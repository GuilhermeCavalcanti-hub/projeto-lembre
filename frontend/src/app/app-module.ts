import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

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
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';

// Layout
import { MenuLateralComponent } from './layout/menu-lateral/menu-lateral.component';
import { CabecalhoComponent } from './layout/cabecalho/cabecalho.component';

// Páginas
import { PainelComponent } from './paginas/painel/painel.component';
import { CompromissosComponent } from './paginas/compromissos/compromissos.component';
import { CategoriasComponent } from './paginas/categorias/categorias.component';
import { TarefasComponent } from './paginas/tarefas/tarefas.component';
import { PerfilComponent } from './paginas/perfil/perfil.component';

// Configuração do idioma
registerLocaleData(localePt);

@NgModule({
  declarations: [
    AppComponent,
    MenuLateralComponent,
    CabecalhoComponent,
    PainelComponent,
    CompromissosComponent,
    CategoriasComponent,
    TarefasComponent,
    PerfilComponent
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
    MatDialogModule,
    MatSnackBarModule,
    MatChipsModule,
    MatDividerModule
  ],

  providers: [
    provideHttpClient(),
    provideNativeDateAdapter(),
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],

  bootstrap: [
    AppComponent
  ]
})
export class AppModule { }