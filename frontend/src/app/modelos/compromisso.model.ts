export interface Compromisso {
  id: number;
  titulo: string;
  descricao: string;
  data: string;
  horario: string;
  categoriaId: number;
  usuarioId: number;
  concluido: boolean;
  dataConclusao: string | null;
}