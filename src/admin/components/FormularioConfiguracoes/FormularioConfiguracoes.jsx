import { LISTAS_CONFIG } from '../../../../supabase/functions/_shared/domain/configEmpresa.js';
import Aviso from '../../../shared/components/Aviso';
import Campo from '../../../shared/components/Campo';
import { useFocoNoPrimeiroErro } from '../../../shared/hooks/useFocoNoPrimeiroErro.js';
import { useFormularioConfiguracoes } from '../../hooks/useFormularioConfiguracoes.js';
import { MAX_ENDERECO, MAX_NOME_EMPRESA, MAX_RODAPE } from '../../utils/configForm.js';
import BarraAcoes from '../BarraAcoes';
import EditorListaOpcoes from '../EditorListaOpcoes';
import LogoEmpresa from '../LogoEmpresa';
import PreviaWhatsapp from '../PreviaWhatsapp';
import SecaoFormulario from '../SecaoFormulario';
import estilos from './FormularioConfiguracoes.module.css';

const DICA_PRIVACIDADE = 'Aparece na Política de Privacidade para os clientes pedirem seus dados.';
const TEXTO_ESCOLHA_DO_CLIENTE =
  'O cliente escolhe uma destas opções ao finalizar o pedido, e ela vai na mensagem do WhatsApp. ' +
  'Sem nenhuma opção cadastrada, a loja não pergunta.';

// Listas de opções que só o administrador cadastra (salvas junto com o resto do formulário).
const LISTAS = [
  {
    campo: 'tipos_unidade',
    titulo: 'Unidades dos produtos',
    texto: 'Opções do campo "Unidade" no cadastro de produto.',
    rotulo: 'Nova unidade',
    exemplo: 'Ex.: Caixa, Pacote, Quilo, 200 ml',
    textoVazio: 'Nenhuma unidade cadastrada ainda: cadastre aqui antes de criar produtos.',
  },
  {
    campo: 'formas_pagamento',
    titulo: 'Formas de pagamento',
    texto: TEXTO_ESCOLHA_DO_CLIENTE,
    rotulo: 'Nova forma de pagamento',
    exemplo: 'Ex.: PIX, Dinheiro, Cartão de crédito',
    textoVazio: 'Nenhuma forma cadastrada: a loja não pergunta a forma de pagamento.',
  },
  {
    campo: 'prazos_pagamento',
    titulo: 'Prazos de pagamento',
    texto: TEXTO_ESCOLHA_DO_CLIENTE,
    rotulo: 'Novo prazo de pagamento',
    exemplo: 'Ex.: À vista, 7 dias, 28 dias, 30/60/90',
    textoVazio: 'Nenhum prazo cadastrado: a loja não pergunta o prazo de pagamento.',
  },
];
const TEXTO_WHATSAPP =
  'É para este número que chega todo pedido feito na loja. Confira com atenção antes de salvar.';

// Configurações da empresa: WhatsApp dos pedidos (primeiro, para o número ficar sempre à vista),
// dados e rodapé da mensagem, listas de opções (unidades, formas e prazos de pagamento) e logo.
// `config`: resposta de `obter`.
export default function FormularioConfiguracoes({ config }) {
  const f = useFormularioConfiguracoes(config);
  const formRef = useFocoNoPrimeiroErro(f.erros);
  const { valores, erros } = f;

  return (
    <form onSubmit={f.salvar} noValidate ref={formRef} className={estilos.formulario}>
      <Aviso>{f.aviso}</Aviso>

      <SecaoFormulario numero="1" titulo="WhatsApp dos pedidos" texto={TEXTO_WHATSAPP}>
        <Campo
          label="WhatsApp da empresa (com DDD)"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          value={valores.whatsapp}
          erro={erros.whatsapp}
          onChange={f.mudarWhatsapp}
        />
        <PreviaWhatsapp valor={valores.whatsapp} salvo={f.whatsappSalvo} />
      </SecaoFormulario>

      <SecaoFormulario numero="2" titulo="Dados da empresa">
        <Campo
          label="Nome da empresa"
          name="nome"
          autoComplete="organization"
          maxLength={MAX_NOME_EMPRESA}
          value={valores.nome}
          erro={erros.nome}
          onChange={(e) => f.mudar('nome', e.target.value)}
        />
        <Campo
          label="CNPJ (opcional)"
          name="cnpj"
          inputMode="numeric"
          autoComplete="off"
          value={valores.cnpj}
          erro={erros.cnpj}
          onChange={(e) => f.mudarCnpj(e.target.value)}
        />
        <Campo
          label="Endereço (opcional)"
          name="endereco"
          autoComplete="off"
          maxLength={MAX_ENDERECO}
          value={valores.endereco}
          erro={erros.endereco}
          onChange={(e) => f.mudar('endereco', e.target.value)}
        />
        <Campo
          label="E-mail para assuntos de privacidade (LGPD)"
          name="email_privacidade"
          type="email"
          inputMode="email"
          autoComplete="off"
          dica={DICA_PRIVACIDADE}
          value={valores.email_privacidade}
          erro={erros.email_privacidade}
          onChange={(e) => f.mudar('email_privacidade', e.target.value)}
        />
        <Campo
          label="Texto de rodapé da mensagem (opcional)"
          name="rodape_mensagem"
          como="textarea"
          rows={3}
          maxLength={MAX_RODAPE}
          value={valores.rodape_mensagem}
          erro={erros.rodape_mensagem}
          dica={`${valores.rodape_mensagem.length} de ${MAX_RODAPE} caracteres`}
          onChange={(e) => f.mudar('rodape_mensagem', e.target.value)}
        />
      </SecaoFormulario>

      {LISTAS.map((lista, indice) => (
        <SecaoFormulario
          key={lista.campo}
          numero={String(indice + 3)}
          titulo={lista.titulo}
          texto={lista.texto}
        >
          <EditorListaOpcoes
            itens={valores[lista.campo]}
            erro={erros[lista.campo]}
            onMudar={(itens) => f.mudar(lista.campo, itens)}
            rotulo={lista.rotulo}
            exemplo={lista.exemplo}
            textoVazio={lista.textoVazio}
            maximo={LISTAS_CONFIG[lista.campo].maximo}
            maxTexto={LISTAS_CONFIG[lista.campo].maxTexto}
          />
        </SecaoFormulario>
      ))}

      <SecaoFormulario numero={String(LISTAS.length + 3)} titulo="Logo">
        <LogoEmpresa urlInicial={config.logo_url} />
      </SecaoFormulario>

      <BarraAcoes enviando={f.enviando} />
    </form>
  );
}
