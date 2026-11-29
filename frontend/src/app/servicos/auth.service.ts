import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Usuario } from '../modelos/usuario.model';

interface RespostaLogin {
    token: string;
    usuario: Usuario;
    mensagem: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private url = '/api/auth';

    constructor(
        private http: HttpClient,
        private router: Router
    ) {}

    cadastrar(
        nome: string,
        email: string,
        senha: string
    ): Observable<any> {

        return this.http.post(`${this.url}/cadastro`, {
            nome,
            email,
            senha
        });
    }

    login(
        email: string,
        senha: string
    ): Observable<RespostaLogin> {

        return this.http.post<RespostaLogin>(
            `${this.url}/login`,
            { email, senha }
        ).pipe(

            tap(resposta => {

                sessionStorage.setItem(
                    'lembre_token',
                    resposta.token
                );

                sessionStorage.setItem(
                    'lembre_usuario',
                    JSON.stringify(resposta.usuario)
                );

            })

        );
    }

    getToken(): string | null {

        return sessionStorage.getItem('lembre_token');

    }

    getUsuario(): Usuario | null {

        const usuario = sessionStorage.getItem(
            'lembre_usuario'
        );

        try {

            return usuario ? JSON.parse(usuario) : null;

        } catch {

            return null;

        }
    }

    estaLogado(): boolean {

        const token = this.getToken();

        if (!token) {
            return false;
        }

        try {

            const parte = token.split('.')[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/');

            const dados = JSON.parse(atob(parte));

            return dados.exp * 1000 > Date.now();

        } catch {

            return false;

        }
    }

    sair(): void {

        sessionStorage.removeItem('lembre_token');
        sessionStorage.removeItem('lembre_usuario');

        this.router.navigate(['/login']);

    }
}