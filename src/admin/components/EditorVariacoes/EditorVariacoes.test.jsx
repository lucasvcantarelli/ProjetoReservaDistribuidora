import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { variacaoVazia } from '../../utils/produtoForm.js';
import EditorVariacoes from './EditorVariacoes';

function Exemplo({ inicial, erros = {}, onRemover = vi.fn() }) {
  const [variacoes, setVariacoes] = useState(inicial ?? [variacaoVazia()]);
  return (
    <EditorVariacoes
      variacoes={variacoes}
      erros={erros}
      onAdicionar={() => setVariacoes((v) => [...v, variacaoVazia()])}
      onMudar={(i, campo, valor) =>
        setVariacoes((v) => v.map((x, j) => (j === i ? { ...x, [campo]: valor } : x)))
      }
      onMover={vi.fn()}
      onRemover={onRemover}
    />
  );
}

const COM_FARDO = {
  ...variacaoVazia(),
  nome_tamanho: '200 ml',
  vende_unidade: true,
  preco_unidade_centavos: 10,
  vende_fardo: true,
  qtd_por_fardo: '1000',
  preco_fardo_centavos: 8500,
};

describe('EditorVariacoes', () => {
  it('cada tamanho começa vendendo por unidade; fardo só mostra campos depois de marcado', async () => {
    render(<Exemplo />);
    expect(screen.getByLabelText('Preço da unidade')).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantidade de unidades por fardo')).not.toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/Vende por embalagem fechada/));
    expect(screen.getByLabelText('Quantidade de unidades por fardo')).toBeInTheDocument();
    expect(screen.getByLabelText('Preço por fardo')).toBeInTheDocument();
  });

  it('mostra quanto custa cada unidade no fardo', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByLabelText(/Vende por embalagem fechada/));
    await userEvent.type(screen.getByLabelText('Quantidade de unidades por fardo'), '1000');
    await userEvent.type(screen.getByLabelText('Preço por fardo'), '85');
    expect(screen.getByText('R$ 0,085 por unidade comprando por fardo')).toBeInTheDocument();
  });

  it('avisa (sem bloquear) quando o fardo não sai mais barato por unidade', () => {
    render(<Exemplo inicial={[{ ...COM_FARDO, preco_unidade_centavos: 8 }]} />);
    expect(screen.getByText(/não está mais barata que a unidade avulsa/)).toBeInTheDocument();
  });

  it('sem aviso quando o fardo é mais barato', () => {
    render(<Exemplo inicial={[COM_FARDO]} />);
    expect(screen.getByText('R$ 0,085 por unidade comprando por fardo')).toBeInTheDocument();
    expect(screen.queryByText(/não está mais barato/)).not.toBeInTheDocument();
  });

  it('adiciona um novo tamanho', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByRole('button', { name: '+ Adicionar unidade' }));
    expect(screen.getAllByLabelText('Unidade')).toHaveLength(2);
  });

  it('mostra erros por campo, inclusive a forma de venda', () => {
    const erros = {
      'variacoes.0': 'Escolha ao menos uma forma de venda.',
      'variacoes.0.nome_tamanho': 'Campo obrigatório.',
    };
    render(<Exemplo erros={erros} />);
    expect(screen.getByText('Campo obrigatório.')).toBeInTheDocument();
    expect(screen.getByText('Escolha ao menos uma forma de venda.')).toBeInTheDocument();
    expect(screen.getByLabelText('Vende por unidade')).toHaveAttribute('aria-invalid', 'true');
  });

  it('desabilita subir no primeiro e descer no último', () => {
    render(<Exemplo inicial={[COM_FARDO, { ...variacaoVazia(), nome_tamanho: '1 L' }]} />);
    expect(screen.getByRole('button', { name: 'Mover 200 ml para cima' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Mover 1 L para baixo' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('chama onRemover do tamanho certo', async () => {
    const onRemover = vi.fn();
    render(
      <Exemplo
        inicial={[COM_FARDO, { ...variacaoVazia(), nome_tamanho: '1 L' }]}
        onRemover={onRemover}
      />,
    );
    const grupo = screen.getAllByRole('group')[1];
    await userEvent.click(within(grupo).getByRole('button', { name: 'Remover 1 L' }));
    expect(onRemover).toHaveBeenCalledWith(1);
  });
});

describe('EditorVariacoes — select de unidade', () => {
  it('oferece as unidades cadastradas e mantém a unidade antiga que saiu da lista', () => {
    render(
      <EditorVariacoes
        variacoes={[{ ...COM_FARDO, nome_tamanho: 'Fardo antigo' }]}
        erros={{}}
        onAdicionar={() => {}}
        onMudar={() => {}}
        onMover={() => {}}
        onRemover={() => {}}
        tiposUnidade={['Caixa', 'Pacote']}
      />,
    );
    const opcoes = screen.getAllByRole('option').map((o) => o.textContent);
    expect(opcoes).toEqual(['Escolha…', 'Caixa', 'Pacote', 'Fardo antigo']);
    expect(screen.getByLabelText('Unidade')).toHaveValue('Fardo antigo');
  });

  it('sem unidades cadastradas, explica onde cadastrar', () => {
    render(
      <EditorVariacoes
        variacoes={[variacaoVazia()]}
        erros={{}}
        onAdicionar={() => {}}
        onMudar={() => {}}
        onMover={() => {}}
        onRemover={() => {}}
        tiposUnidade={[]}
      />,
    );
    expect(screen.getByText(/Cadastre as unidades em Configurações/)).toBeInTheDocument();
  });
});
