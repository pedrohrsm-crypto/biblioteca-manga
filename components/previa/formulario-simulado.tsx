'use client';
// Formulário do wireframe: nada é enviado a servidor. Ao enviar, só navega para o destino, para a
// jornada poder ser percorrida na prévia. A senha digitada nunca vai para a URL nem para lugar algum.
import { useRouter } from 'next/navigation';
import type { FormEvent, ReactNode } from 'react';

export function FormularioSimulado({ destino, children, rotulo }: { destino: string; children: ReactNode; rotulo: string }) {
  const roteador = useRouter();
  function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    roteador.push(destino);
  }
  return (
    <form onSubmit={aoEnviar} className="space-y-4" noValidate>
      {children}
      <button type="submit" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md bg-primaria px-4 font-semibold text-texto-na-primaria">
        {rotulo}
      </button>
    </form>
  );
}
