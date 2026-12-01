import { useEffect, useState } from 'react';
import { IconeSetaCima } from '../Icones';
import estilos from './VoltarAoTopo.module.css';

// A partir daqui (em px rolados) o botão aparece.
const LIMITE_ROLAGEM = 400;

// Botão flutuante "Voltar ao topo": aparece depois de rolar a página e leva de volta ao título
// (o foco vai para o <h1>, para quem usa teclado ou leitor de tela continuar dali).
export default function VoltarAoTopo() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > LIMITE_ROLAGEM);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  function subir() {
    const semAnimacao = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: semAnimacao ? 'auto' : 'smooth' });
    document.querySelector('main h1')?.focus({ preventScroll: true });
  }

  if (!visivel) return null;
  return (
    <button type="button" className={estilos.botao} onClick={subir} aria-label="Voltar ao topo">
      <IconeSetaCima />
      <span className={estilos.texto}>Topo</span>
    </button>
  );
}
