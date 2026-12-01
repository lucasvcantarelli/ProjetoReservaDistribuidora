import Botao from '../../../shared/components/Botao';
import Campo from '../../../shared/components/Campo';
import { MAX_NOME_FARDO } from '../../../../supabase/functions/_shared/domain/produto.js';
import { nomeDaEmbalagem } from '../../../../supabase/functions/_shared/domain/pedido.js';
import { resumoDoFardo } from '../../utils/produtoForm.js';
import CampoPreco from '../CampoPreco';
import ControlesOrdem from '../ControlesOrdem';
import estilos from './CartaoVariacao.module.css';

const SO_DIGITOS = /\D/g;
const DICA_SEM_UNIDADES = 'Cadastre as unidades em Configurações → "Unidades dos produtos".';

// Opções do select: as cadastradas em Configurações + a unidade já gravada no produto, caso ela
// tenha saído da lista (produto antigo continua editável sem perder o valor).
function opcoesDeUnidade(tipos, atual) {
  const valor = atual.trim();
  return valor && !tipos.includes(valor) ? [...tipos, valor] : tipos;
}

// Uma unidade do produto (select com as unidades cadastradas em Configurações): nome + formas de venda (unidade e/ou embalagem fechada) com seus preços.
// A embalagem tem nome livre (Fardo, Caixa, Pacote…); internamente continua sendo a forma "fardo".
// `erros` usa as chaves curtas: nome_tamanho, forma, preco_unidade_centavos, nome_fardo,
// qtd_por_fardo, preco_fardo_centavos.
export default function CartaoVariacao({
  variacao,
  indice,
  total,
  erros,
  ocupado,
  onMudar,
  onMover,
  onRemover,
  tiposUnidade = [],
}) {
  const nome = variacao.nome_tamanho.trim() || `unidade ${indice + 1}`;
  const fardo = resumoDoFardo(variacao);
  const embalagem = nomeDaEmbalagem(variacao).toLocaleLowerCase('pt-BR');

  return (
    <fieldset className={estilos.cartao}>
      <legend className={estilos.titulo}>Unidade {indice + 1}</legend>
      <div className={estilos.topo}>
        <Campo
          label="Unidade"
          como="select"
          value={variacao.nome_tamanho}
          erro={erros.nome_tamanho}
          dica={tiposUnidade.length === 0 ? DICA_SEM_UNIDADES : undefined}
          onChange={(e) => onMudar('nome_tamanho', e.target.value)}
        >
          <option value="" disabled>
            Escolha…
          </option>
          {opcoesDeUnidade(tiposUnidade, variacao.nome_tamanho).map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </Campo>
        <div className={estilos.controles}>
          <ControlesOrdem
            id={variacao.chave}
            nome={nome}
            primeira={indice === 0}
            ultima={indice === total - 1}
            ocupado={ocupado}
            onMover={onMover}
          />
          <Botao
            variante="texto"
            className={estilos.remover}
            aria-label={`Remover ${nome}`}
            onClick={onRemover}
          >
            Remover
          </Botao>
        </div>
      </div>

      <div className={estilos.formas}>
        <div className={estilos.forma}>
          <label className={estilos.opcao}>
            <input
              type="checkbox"
              checked={variacao.vende_unidade}
              aria-invalid={erros.forma ? true : undefined}
              onChange={(e) => onMudar('vende_unidade', e.target.checked)}
            />
            Vende por unidade
          </label>
          {variacao.vende_unidade && (
            <CampoPreco
              label="Preço da unidade"
              valor={variacao.preco_unidade_centavos}
              erro={erros.preco_unidade_centavos}
              onChange={(centavos) => onMudar('preco_unidade_centavos', centavos)}
            />
          )}
        </div>

        <div className={estilos.forma}>
          <label className={estilos.opcao}>
            <input
              type="checkbox"
              checked={variacao.vende_fardo}
              onChange={(e) => onMudar('vende_fardo', e.target.checked)}
            />
            Vende por embalagem fechada (fardo, caixa, pacote…)
          </label>
          {variacao.vende_fardo && (
            <>
              <Campo
                label="Nome da embalagem"
                value={variacao.nome_fardo}
                erro={erros.nome_fardo}
                dica="Como o cliente vai ver: Fardo, Caixa, Pacote, Display…"
                maxLength={MAX_NOME_FARDO}
                autoComplete="off"
                onChange={(e) => onMudar('nome_fardo', e.target.value)}
              />
              <Campo
                label={`Quantidade de unidades por ${embalagem}`}
                value={variacao.qtd_por_fardo}
                erro={erros.qtd_por_fardo}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ex.: 1000"
                onChange={(e) => onMudar('qtd_por_fardo', e.target.value.replace(SO_DIGITOS, ''))}
              />
              <CampoPreco
                label={`Preço por ${embalagem}`}
                valor={variacao.preco_fardo_centavos}
                erro={erros.preco_fardo_centavos}
                onChange={(centavos) => onMudar('preco_fardo_centavos', centavos)}
              />
              {fardo && <p className={estilos.resumo}>{fardo.texto}</p>}
              {fardo && !fardo.maisBarato && (
                <p className={estilos.alerta} role="status">
                  Atenção: por unidade, a embalagem não está mais barata que a unidade avulsa (
                  {fardo.unidade}). Confira os preços.
                </p>
              )}
            </>
          )}
        </div>
      </div>
      {erros.forma && (
        <p className={estilos.erro} role="alert">
          {erros.forma}
        </p>
      )}
    </fieldset>
  );
}
