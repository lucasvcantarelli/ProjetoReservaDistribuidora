import { Link } from 'react-router-dom';
import Botao from '../../../shared/components/Botao';
import Campo from '../../../shared/components/Campo';
import { formatarReais } from '../../../shared/utils/formatar.js';
import { useCompra } from '../../hooks/useCompra.js';
import { rotuloDaForma, textoDoPreco } from '../../utils/produto.js';
import GaleriaProduto from '../GaleriaProduto';
import SeletorQuantidade from '../SeletorQuantidade';
import estilos from './DetalheProduto.module.css';

export default function DetalheProduto({ produto }) {
  const compra = useCompra(produto);
  const { variacao, forma } = compra;

  return (
    <article className={estilos.detalhe}>
      <GaleriaProduto fotos={produto.fotos} nome={produto.nome} />

      <div className={estilos.info}>
        <Link to={`/categoria/${produto.categoria.slug}`} className={estilos.categoria}>
          {produto.categoria.nome}
        </Link>
        <h1 className={estilos.nome}>{produto.nome}</h1>
        {produto.descricao && <p className={estilos.descricao}>{produto.descricao}</p>}

        {variacao ? (
          <>
            <div className={estilos.escolhas}>
              <Campo
                label="Unidade"
                como="select"
                name="tamanho"
                value={variacao.id}
                onChange={(e) => compra.escolherVariacao(e.target.value)}
              >
                {compra.variacoes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nome_tamanho}
                  </option>
                ))}
              </Campo>
              <Campo
                label="Forma de venda"
                como="select"
                name="forma"
                value={forma}
                onChange={(e) => compra.escolherForma(e.target.value)}
              >
                {compra.formas.map((f) => (
                  <option key={f} value={f}>
                    {rotuloDaForma(f, variacao)}
                  </option>
                ))}
              </Campo>
            </div>

            <p className={estilos.preco} aria-live="polite">
              <span className={estilos.valor}>{formatarReais(compra.preco)}</span>
              <span className={estilos.unidadeDoPreco}>{textoDoPreco(variacao, forma)}</span>
            </p>

            <div className={estilos.compra}>
              <SeletorQuantidade valor={compra.quantidade} onMudar={compra.mudarQuantidade} />
              <Botao className={estilos.adicionar} onClick={compra.adicionarAoCarrinho}>
                Adicionar ao carrinho
              </Botao>
            </div>
          </>
        ) : (
          <p className={estilos.indisponivel}>Este produto está indisponível no momento.</p>
        )}
      </div>
    </article>
  );
}
