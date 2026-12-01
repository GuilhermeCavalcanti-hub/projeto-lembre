import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NotificacaoService } from './notificacao.service';

@Injectable({
    providedIn: 'root'
})
export class ApiService {

    private url = '/api';

    constructor(
        private http: HttpClient,
        private notificacao: NotificacaoService
    ) {}

    listar<T>(entidade: string): Observable<T[]> {
        return this.http.get<T[]>(
            `${this.url}/${entidade}`
        );
    }

    cadastrar(entidade: string, dados: object): Observable<any> {
        return this.http.post(
            `${this.url}/${entidade}`,
            dados
        );
    }

    editar(entidade: string, id: number, dados: object): Observable<any> {
        return this.http.put(
            `${this.url}/${entidade}/${id}`,
            dados
        );
    }

    excluir(entidade: string, id: number): Observable<any> {
        return this.http.delete(
            `${this.url}/${entidade}/${id}`
        );
    }

    alterarStatus(
        id: number,
        concluida: boolean
    ): Observable<any> {

        return this.http.patch(
            `${this.url}/tarefas/${id}/status`,
            { concluida }
        );
    }


    alterarStatusCompromisso(
        id: number,
        concluido: boolean
    ): Observable<any> {

        return this.http.patch(
            `${this.url}/compromissos/${id}/status`,
            { concluido }
        );
    }

    dashboard(): Observable<{
        totalCompromissos: number;
        tarefasPendentes: number;
        tarefasConcluidas: number;
    }> {

        return this.http.get<{
            totalCompromissos: number;
            tarefasPendentes: number;
            tarefasConcluidas: number;
        }>(`${this.url}/dashboard`);

    }

    tratarErro(erro: any): void {

        const mensagem = erro.error?.mensagem
            || 'Não foi possível realizar a operação.';

        this.notificacao.erro(mensagem);

        console.error(erro);
    }

}