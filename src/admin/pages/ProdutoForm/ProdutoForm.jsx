import { useParams } from 'react-router-dom';
import Carregando from '../../../shared/components/Carregando';
import FalhaDeCarga from '../../components/FalhaDeCarga';
import FormularioProduto from '../../components/FormularioProduto';
import PaginaAdmin from '../../components/PaginaAdmin';
import { useCategorias } from '../../hooks/useCategorias.js';
import { useConfiguracoes } from '../../hooks/useConfiguracoes.js';
import { useProdutoPorId } from '../../hooks/useProdutoPorId.js';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina.js';

// Novo produto (/produtos/novo) ou edição (/produtos/:id): espera o produto, as categorias e as
// configurações (unidades cadastradas) chegarem.
export default function ProdutoForm() {
  const { id } = useParams();
  const titulo = id ? 'Editar produto' : 'Novo produto';
  useTituloDaPagina(titulo);
  const carga = useProdutoPorId(id);
  const rota = id ? `/produtos/${id}` : '/produtos/novo';
  const categorias = useCategorias(rota);
  const configuracoes = useConfiguracoes(rota);

  function corpo() {
    if (carga.erro) return <FalhaDeCarga erro={carga.erro} onTentarDeNovo={carga.recarregar} />;
    if (categorias.erroCarga) {
      return <FalhaDeCarga erro={categorias.erroCarga} onTentarDeNovo={categorias.recarregar} />;
    }
    if (configuracoes.erro) {
      return <FalhaDeCarga erro={configuracoes.erro} onTentarDeNovo={configuracoes.recarregar} />;
    }
    if (carga.carregando || categorias.carregando || configuracoes.carregando) {
      return <Carregando />;
    }
    return (
      <FormularioProduto
        key={id ?? 'novo'}
        produto={id ? carga.produto : null}
        categorias={categorias.itens}
        tiposUnidade={configuracoes.config.tipos_unidade ?? []}
      />
    );
  }

  return <PaginaAdmin titulo={titulo}>{corpo()}</PaginaAdmin>;
}
