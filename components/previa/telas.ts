// Mapa das 13 telas da baixa fidelidade aprovada (docs/freelance/FIDELIDADE.md §1, versão 2) e dos
// estados de cada uma. É a ÚNICA fonte: as páginas, a faixa de prévia e o e2e leem daqui.
// Os estados vêm da URL (`?estado=`), nunca do banco: a média fidelidade não lê nem grava dado.

export type EstadoPrevia = { id: string; rotulo: string; nota?: string };
export type ChaveTela =
  | 'inicio' | 'entrar' | 'estante' | 'obra' | 'enviar' | 'leitorEpub' | 'leitorCbz'
  | 'acervo' | 'recomendacoes' | 'conta' | 'ajuda' | 'termos' | 'naoEncontrado';
export type TelaPrevia = { n: number; nome: string; rota: string; estados: EstadoPrevia[] };

/**
 * A rota real da Conta é `/conta`, mas o proxy do starter manda `/conta` sem sessão para `/entrar`
 * (lib/seguranca/papeis.ts, fora desta frente). Enquanto a frente de contas não liga a sessão, o
 * wireframe mora em `/conta-previa`. É a única linha a trocar quando ela chegar (risco #4).
 */
export const ROTA_CONTA = '/conta-previa';

const NORMAL: EstadoPrevia = { id: 'normal', rotulo: 'Normal' };

export const TELAS: Record<ChaveTela, TelaPrevia> = {
  inicio: { n: 1, nome: 'Início', rota: '/', estados: [NORMAL, { id: 'carregando', rotulo: 'Vitrine carregando' }, { id: 'indisponivel', rotulo: 'Vitrine indisponível' }] },
  entrar: {
    n: 2, nome: 'Entrar', rota: '/entrar',
    estados: [NORMAL, { id: 'senha-errada', rotulo: 'Senha errada' }, { id: 'nao-convidado', rotulo: 'E-mail não convidado' }, { id: 'recuperar', rotulo: 'Recuperar senha' }, { id: 'recuperar-enviado', rotulo: 'Recuperar: enviado' }, { id: 'criar-senha', rotulo: 'Criar senha pelo convite' }, { id: 'sessao-expirada', rotulo: 'Sessão expirada' }],
  },
  estante: {
    n: 3, nome: 'Estante', rota: '/estante',
    estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando' }, { id: 'erro', rotulo: 'Erro ao carregar' }, { id: 'vazia', rotulo: 'Vazia (excluiu tudo)' }, { id: 'sem-resultado', rotulo: 'Filtro sem resultado' }, { id: 'sem-leitura', rotulo: 'Sem leitura em andamento' }, { id: 'boas-vindas', rotulo: 'Boas-vindas (conta nova)' }],
  },
  obra: {
    n: 4, nome: 'Obra', rota: '/obra/o1',
    estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando' }, { id: 'erro', rotulo: 'Erro' }, { id: 'confirmar-recomecar', rotulo: 'Confirmar recomeço' }, { id: 'confirmar-excluir', rotulo: 'Confirmar exclusão' }],
  },
  enviar: {
    n: 5, nome: 'Enviar', rota: '/enviar',
    estados: [NORMAL, { id: 'sem-espaco', rotulo: 'Sem espaço' }, { id: 'maior-que-cota', rotulo: 'Maior que a cota' }, { id: 'enviando', rotulo: 'Enviando' }, { id: 'falhou', rotulo: 'Falhou' }, { id: 'recusado', rotulo: 'Recusado pelo servidor' }, { id: 'pronto', rotulo: 'Pronto' }],
  },
  leitorEpub: {
    n: 6, nome: 'Leitor de EPUB', rota: '/ler/o1',
    estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando com capa' }, { id: 'nao-abriu', rotulo: 'Não abriu' }, { id: 'outro-aparelho', rotulo: 'Posição de outro aparelho' }, { id: 'painel', rotulo: 'Painel Aa' }, { id: 'fim', rotulo: 'Fim da obra' }, { id: 'url-renovada', rotulo: 'URL renovada', nota: 'Sem mudança na tela: o leitor não percebe a renovação.' }],
  },
  leitorCbz: {
    n: 7, nome: 'Leitor de mangá (CBZ)', rota: '/ler/o2',
    estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando com capa' }, { id: 'nao-abriu', rotulo: 'Não abriu' }, { id: 'outro-aparelho', rotulo: 'Posição de outro aparelho' }, { id: 'painel', rotulo: 'Painel Aa' }, { id: 'pagina-nao-baixa', rotulo: 'Página que não baixa' }, { id: 'fim', rotulo: 'Fim da obra' }, { id: 'url-renovada', rotulo: 'URL renovada', nota: 'Sem mudança na tela: o leitor não percebe a renovação.' }],
  },
  acervo: { n: 8, nome: 'Acervo', rota: '/acervo', estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando' }, { id: 'erro', rotulo: 'Erro' }] },
  recomendacoes: {
    n: 9, nome: 'Recomendações', rota: '/recomendacoes',
    estados: [NORMAL, { id: 'carregando', rotulo: 'Carregando' }, { id: 'sem-historico', rotulo: 'Para começar (sem histórico)' }, { id: 'tudo-lido', rotulo: 'Acervo todo lido' }],
  },
  conta: {
    n: 10, nome: 'Conta', rota: ROTA_CONTA,
    estados: [NORMAL, { id: 'reautenticacao', rotulo: 'Reautenticação' }, { id: 'exportacao-pronta', rotulo: 'Exportação pronta' }, { id: 'exclusao-pendente', rotulo: 'Exclusão pendente' }],
  },
  ajuda: { n: 11, nome: 'Ajuda e FAQ', rota: '/ajuda', estados: [] },
  termos: { n: 12, nome: 'Termos e privacidade', rota: '/termos', estados: [] },
  naoEncontrado: { n: 13, nome: 'Não encontrado', rota: '/obra/x-outra-conta', estados: [] },
};

/** Estado pedido pela URL, ou `normal` se for desconhecido (nunca confia no texto cru). */
export function estadoDe(tela: ChaveTela, bruto: string | string[] | undefined): string {
  const id = Array.isArray(bruto) ? bruto[0] : bruto;
  return TELAS[tela].estados.some((e) => e.id === id) ? (id as string) : 'normal';
}

/** Destinos do "voltar" das telas sem barra: lista fechada, nunca um caminho vindo da URL. */
const ORIGENS: Record<string, string> = { inicio: '/', conta: ROTA_CONTA, enviar: '/enviar', leitor: '/ler/o1', estante: '/estante', acervo: '/acervo', recomendacoes: '/recomendacoes' };
/** A chave de origem da URL, só se estiver na lista fechada (nunca o texto cru, nunca `constructor`). */
export function chaveDeOrigem(bruto: string | string[] | undefined): string | undefined {
  const chave = Array.isArray(bruto) ? bruto[0] : bruto;
  return chave !== undefined && Object.hasOwn(ORIGENS, chave) ? chave : undefined;
}
export function origemDe(bruto: string | string[] | undefined, padrao: string): string {
  const chave = chaveDeOrigem(bruto);
  return chave ? ORIGENS[chave] : padrao;
}
