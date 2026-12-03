// Chave do tema salvo no aparelho e o script que o aplica ANTES da primeira pintura (sem piscar).
// Vive fora do componente de cliente para o layout (servidor) poder ler os dois valores.
export const CHAVE_TEMA = 'biblioteca-tema';
export const SCRIPT_TEMA = `try{var t=localStorage.getItem('${CHAVE_TEMA}');if(t==='claro'||t==='escuro'||t==='sepia')document.documentElement.setAttribute('data-tema',t)}catch(e){}`;
