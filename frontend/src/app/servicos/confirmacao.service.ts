import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import { Confirmacao } from '../confirmacao/confirmacao';
@Injectable({
    providedIn: 'root'
})

export class ConfirmacaoService {

    constructor(private dialog: MatDialog) {}

    abrir(
        titulo: string,
        mensagem: string
    ): Observable<boolean> {

        const janela = this.dialog.open(Confirmacao, {
            width: '440px',
            maxWidth: '95vw',
            autoFocus: false,
            data: {
                titulo,
                mensagem
            }
        });

        return janela.afterClosed().pipe(
            map(resultado => resultado === true)
        );

    }

}