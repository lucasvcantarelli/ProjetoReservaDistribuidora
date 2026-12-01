import { useMarcaEmpresa } from '../../hooks/useMarcaEmpresa.js';
import estilos from './MarcaPainel.module.css';

// Topo do painel: logo da empresa (enviada em Configurações) + "Painel administrativo".
// `quebrar`: o texto pode ir para a segunda linha (no menu lateral, que é estreito); sem ele, o
// texto fica numa linha só e é cortado com reticências (barra do celular).
export default function MarcaPainel({ className = '', quebrar = false }) {
  const { nome, logoUrl } = useMarcaEmpresa();

  return (
    <span
      className={[estilos.marca, quebrar && estilos.quebrar, className].filter(Boolean).join(' ')}
    >
      {logoUrl && (
        <img
          src={logoUrl}
          alt={nome ? `Logo ${nome}` : 'Logo da empresa'}
          className={estilos.logo}
        />
      )}
      <span className={estilos.texto}>Painel administrativo</span>
    </span>
  );
}
