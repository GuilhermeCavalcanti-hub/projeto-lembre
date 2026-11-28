export interface Tarefa {
  id: number;
  titulo: string;
  prazo: string;
  concluida: boolean;
  usuarioId: number;
  compromissoId?: number;
}