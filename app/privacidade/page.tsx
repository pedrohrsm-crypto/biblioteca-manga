import { redirect } from 'next/navigation';

// A política mora em /termos (Termos e privacidade, tela 12 do mapa).
export default function Privacidade() {
  redirect('/termos');
}
