import { useState } from 'react';
import Botao from '../../../shared/components/Botao';
import Campo from '../../../shared/components/Campo';
import ControlesOrdem from '../ControlesOrdem';
import estilos from './EditorListaOpcoes.module.css';

const TECLA_ENTER = 'Enter';
const MSG_VAZIA = 'Digite o nome antes de adicionar.';
const MSG_REPETIDA = 'Esse item já está na lista.';

const normalizar = (texto) => texto.trim().replace(/\s+/g, ' ');
const mesmo = (a, b) => a.toLocaleLowerCase('pt-BR') === b.toLocaleLowerCase('pt-BR');

// Lista de opções que o administrador cadastra (formas e prazos de pagamento, tipos de unidade…):
// adicionar (botão ou Enter), remover e reordenar.
// `itens`: lista atual; `onMudar(novaLista)`; `erro`: mensagem do servidor/validação da lista.
// `rotulo`: rótulo do campo de novo item; `exemplo`: placeholder; `textoVazio`: lista sem itens;
// `maximo` / `maxTexto`: limites (iguais aos do servidor).
export default function EditorListaOpcoes({
  itens,
  erro,
  onMudar,
  rotulo,
  exemplo,
  textoVazio,
  maximo,
  maxTexto,
}) {
  const [novo, setNovo] = useState('');
  const [erroNovo, setErroNovo] = useState('');

  function adicionar() {
    const texto = normalizar(novo);
    if (!texto) return setErroNovo(MSG_VAZIA);
    if (itens.some((i) => mesmo(i, texto))) return setErroNovo(MSG_REPETIDA);
    if (itens.length >= maximo) return setErroNovo(`A lista aceita no máximo ${maximo} itens.`);
    onMudar([...itens, texto]);
    setNovo('');
    setErroNovo('');
  }

  // Enter no campo adiciona à lista em vez de enviar o formulário inteiro.
  function aoTeclar(evento) {
    if (evento.key !== TECLA_ENTER) return;
    evento.preventDefault();
    adicionar();
  }

  function mover(indice, delta) {
    const lista = [...itens];
    const [item] = lista.splice(indice, 1);
    lista.splice(indice + delta, 0, item);
    onMudar(lista);
  }

  return (
    <div className={estilos.editor}>
      {itens.length > 0 ? (
        <ul className={estilos.lista}>
          {itens.map((item, indice) => (
            <li key={item} className={estilos.item}>
              <span className={estilos.nome}>{item}</span>
              <ControlesOrdem
                id={`${rotulo}-${indice}`}
                nome={item}
                primeira={indice === 0}
                ultima={indice === itens.length - 1}
                onMover={(delta) => mover(indice, delta)}
              />
              <Botao
                variante="texto"
                className={estilos.remover}
                aria-label={`Remover ${item}`}
                onClick={() => onMudar(itens.filter((_, i) => i !== indice))}
              >
                Remover
              </Botao>
            </li>
          ))}
        </ul>
      ) : (
        <p className={estilos.vazio}>{textoVazio}</p>
      )}
      {erro && (
        <p className={estilos.erro} role="alert">
          {erro}
        </p>
      )}

      <div className={estilos.adicionar}>
        <Campo
          label={rotulo}
          autoComplete="off"
          placeholder={exemplo}
          maxLength={maxTexto}
          value={novo}
          erro={erroNovo}
          onChange={(e) => {
            setNovo(e.target.value);
            if (erroNovo) setErroNovo('');
          }}
          onKeyDown={aoTeclar}
        />
        <Botao variante="secundario" className={estilos.botaoAdicionar} onClick={adicionar}>
          Adicionar
        </Botao>
      </div>
    </div>
  );
}
