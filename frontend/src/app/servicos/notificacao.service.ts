import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
    providedIn: 'root'
})

export class NotificacaoService {

    constructor(private snackBar: MatSnackBar) {}

    sucesso(mensagem: string): void {

        this.snackBar.open(mensagem, 'Fechar', {

            duration: 3500,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['notificacao-sucesso']

        });

    }

    erro(mensagem: string): void {

        this.snackBar.open(mensagem, 'Fechar', {

            duration: 5000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['notificacao-erro']

        });

    }

    aviso(mensagem: string): void {

        this.snackBar.open(mensagem, 'Fechar', {

            duration: 4000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['notificacao-aviso']

        });

    }

}