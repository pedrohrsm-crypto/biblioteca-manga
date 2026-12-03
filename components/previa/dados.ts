// Dados fictícios fixos da prévia. Nada aqui vem de banco, e nenhum nome é de pessoa real:
// as obras são de domínio público e o e-mail usa o domínio reservado `.example`.
export type Obra = {
  id: string;
  titulo: string;
  autor: string;
  tipo: 'EPUB' | 'CBZ';
  mb: number;
  origem: 'sua' | 'acervo';
  status: 'lendo' | 'quero' | 'lido';
  progresso: number; // 0 a 100
  posicao: string;
};

export const OBRAS: Obra[] = [
  { id: 'o1', titulo: 'Dom Casmurro', autor: 'Machado de Assis', tipo: 'EPUB', mb: 1.8, origem: 'sua', status: 'lendo', progresso: 62, posicao: 'Capítulo 71' },
  { id: 'o2', titulo: 'Hokusai Manga, volume 1', autor: 'Katsushika Hokusai', tipo: 'CBZ', mb: 18.6, origem: 'sua', status: 'lendo', progresso: 8, posicao: 'Página 12 de 150' },
  { id: 'o3', titulo: 'Quincas Borba', autor: 'Machado de Assis', tipo: 'EPUB', mb: 0.4, origem: 'sua', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'o4', titulo: 'Memórias Póstumas de Brás Cubas', autor: 'Machado de Assis', tipo: 'EPUB', mb: 0.2, origem: 'sua', status: 'lido', progresso: 100, posicao: 'Fim' },
  { id: 'n1', titulo: 'Os Sertões', autor: 'Euclides da Cunha', tipo: 'EPUB', mb: 1.2, origem: 'sua', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'a1', titulo: 'O Alienista', autor: 'Machado de Assis', tipo: 'EPUB', mb: 0.3, origem: 'acervo', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'a2', titulo: 'Iracema', autor: 'José de Alencar', tipo: 'EPUB', mb: 0.3, origem: 'acervo', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'a3', titulo: 'O Cortiço', autor: 'Aluísio Azevedo', tipo: 'EPUB', mb: 0.6, origem: 'acervo', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'a4', titulo: 'O Ateneu', autor: 'Raul Pompeia', tipo: 'EPUB', mb: 0.5, origem: 'acervo', status: 'quero', progresso: 0, posicao: 'Início' },
  { id: 'a5', titulo: 'Hokusai Manga, volume 2', autor: 'Katsushika Hokusai', tipo: 'CBZ', mb: 21.4, origem: 'acervo', status: 'quero', progresso: 0, posicao: 'Início' },
];

export const obraPorId = (id: string): Obra | undefined => OBRAS.find((o) => o.id === id);
/** A obra que o estado "Pronto" do envio acabou de enviar: ainda não entra nas contas da estante. */
export const RECEM_ENVIADA = OBRAS.find((o) => o.id === 'n1')!;
export const DA_ESTANTE = OBRAS.filter((o) => o.origem === 'sua' && o.id !== RECEM_ENVIADA.id);
export const DO_ACERVO = OBRAS.filter((o) => o.origem === 'acervo');

export const COTA_MB = 50;
export const USADO_MB = Math.round(DA_ESTANTE.reduce((s, o) => s + o.mb, 0));
export const EMAIL_FICTICIO = 'leitor@exemplo.example';
export const EMAIL_AJUDA = 'ajuda@biblioteca.example';

export const ROTULO_STATUS = { lendo: 'Lendo', quero: 'Quero ler', lido: 'Lido' } as const;
export const MB = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
