import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'app-confirmacao',
    standalone: false,
    templateUrl: './confirmacao.html',
    styleUrl: './confirmacao.scss'
})

export class Confirmacao {

    constructor(
        private dialogRef: MatDialogRef<Confirmacao>,
        @Inject(MAT_DIALOG_DATA) public dados: {
            titulo: string;
            mensagem: string;
        }
    ) {}

    cancelar(): void {
        this.dialogRef.close(false);
    }

    confirmar(): void {
        this.dialogRef.close(true);
    }

}