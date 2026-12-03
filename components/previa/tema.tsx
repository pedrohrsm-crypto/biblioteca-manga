'use client';
// Tema escolhido pelo leitor: claro, escuro, sépia ou o do sistema. Fica no aparelho (localStorage,
// sempre em try/catch) e vira `data-tema` na <html>, que os tokens de app/globals.css leem.
// Na versão real a preferência vai para a conta (ideia I-04); aqui é só da prévia.
import { useEffect, useSyncExternalStore } from 'react';
import { CHAVE_TEMA } from './tema-chave';

export type Tema = 'sistema' | 'claro' | 'escuro' | 'sepia';
const EVENTO = 'biblioteca-tema-mudou';
const TEMAS: Array<{ id: Tema; rotulo: string }> = [
  { id: 'sistema', rotulo: 'Sistema' },
  { id: 'claro', rotulo: 'Claro' },
  { id: 'escuro', rotulo: 'Escuro' },
  { id: 'sepia', rotulo: 'Sépia' },
];

// Sem armazenamento (janela privada, dados bloqueados) o tema vale só até recarregar.
let emMemoria: Tema = 'sistema';

function ler(): Tema {
  try {
    const v = window.localStorage.getItem(CHAVE_TEMA);
    return TEMAS.some((t) => t.id === v) ? (v as Tema) : emMemoria;
  } catch {
    return emMemoria;
  }
}

function guardar(id: Tema) {
  emMemoria = id;
  try {
    window.localStorage.setItem(CHAVE_TEMA, id);
  } catch {
    // já está em memória
  }
}

function aplicar(tema: Tema) {
  const raiz = document.documentElement;
  if (tema === 'sistema') raiz.removeAttribute('data-tema');
  else raiz.setAttribute('data-tema', tema);
}

function assinar(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener('storage', aviso);
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener('storage', aviso);
  };
}

function useTema(): Tema {
  const tema = useSyncExternalStore(assinar, ler, () => 'sistema' as Tema);
  // Lê o valor real (não o do servidor, sempre 'sistema') para não apagar o tema que o script do <head> já aplicou.
  useEffect(() => aplicar(ler()), [tema]);
  return tema;
}

/** Aplica o tema salvo em toda página (inclusive a de não encontrado). Não desenha nada. */
export function AplicarTema() {
  useTema();
  return null;
}

export function SeletorDeTema() {
  const atual = useTema();
  function escolher(id: Tema) {
    guardar(id);
    window.dispatchEvent(new Event(EVENTO));
  }
  return (
    <div role="group" aria-label="Tema" className="flex flex-wrap gap-2">
      {TEMAS.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={atual === t.id}
          onClick={() => escolher(t.id)}
          className="min-h-11 min-w-11 rounded-md border border-borda px-4 font-semibold aria-pressed:border-primaria aria-pressed:bg-primaria aria-pressed:text-texto-na-primaria"
        >
          {t.rotulo}
        </button>
      ))}
    </div>
  );
}
