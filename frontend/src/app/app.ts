import {
    Component,
    ChangeDetectorRef
} from '@angular/core';

import {
    Router,
    NavigationEnd
} from '@angular/router';

@Component({
    selector: 'app-root',
    standalone: false,
    templateUrl: './app.html',
    styleUrl: './app.css'
})

export class App {

    title = 'Lembre';

    mostrarMenu = false;
    menuAberto = false;

    constructor(
        private router: Router,
        private cdr: ChangeDetectorRef
    ) {

        this.router.events.subscribe(evento => {

            if (evento instanceof NavigationEnd) {

                const rota = evento.urlAfterRedirects
                    .split('?')[0]
                    .split('#')[0];

                this.mostrarMenu =
                    rota !== '/login' &&
                    rota !== '/cadastro';

                this.menuAberto = false;

                this.cdr.markForCheck();

            }

        });

    }

    alternarMenu(): void {
        this.menuAberto = !this.menuAberto;
    }

    fecharMenu(): void {
        this.menuAberto = false;
    }

}