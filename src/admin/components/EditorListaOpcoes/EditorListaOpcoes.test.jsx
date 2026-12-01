import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import EditorListaOpcoes from './EditorListaOpcoes';

const ROTULO = 'Novo prazo de pagamento';

function Exemplo({ inicial = [], maximo = 20 }) {
  const [itens, setItens] = useState(inicial);
  return (
    <EditorListaOpcoes
      itens={itens}
      onMudar={setItens}
      rotulo={ROTULO}
      exemplo="Ex.: 28 dias"
      textoVazio="Nenhum prazo cadastrado."
      maximo={maximo}
      maxTexto={60}
    />
  );
}

const campo = () => screen.getByLabelText(ROTULO);
const nomes = () => screen.getAllByRole('listitem').map((li) => li.firstChild.textContent);

describe('EditorListaOpcoes', () => {
  it('adiciona com o botão ou com Enter, sem espaços sobrando', async () => {
    render(<Exemplo />);
    expect(screen.getByText('Nenhum prazo cadastrado.')).toBeInTheDocument();
    await userEvent.type(campo(), '  À vista ');
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
    await userEvent.type(campo(), '28   dias{Enter}');
    expect(nomes()).toEqual(['À vista', '28 dias']);
    expect(campo()).toHaveValue('');
  });

  it('não aceita vazio, repetido nem passar do máximo', async () => {
    render(<Exemplo inicial={['PIX']} maximo={2} />);
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(screen.getByText('Digite o nome antes de adicionar.')).toBeInTheDocument();
    await userEvent.type(campo(), 'pix{Enter}');
    expect(screen.getByText('Esse item já está na lista.')).toBeInTheDocument();
    await userEvent.clear(campo());
    await userEvent.type(campo(), 'Dinheiro{Enter}');
    await userEvent.type(campo(), 'Cartão{Enter}');
    expect(screen.getByText('A lista aceita no máximo 2 itens.')).toBeInTheDocument();
    expect(nomes()).toEqual(['PIX', 'Dinheiro']);
  });

  it('remove e reordena', async () => {
    render(<Exemplo inicial={['PIX', 'Boleto', 'Cartão']} />);
    await userEvent.click(screen.getByRole('button', { name: 'Mover Cartão para cima' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover PIX' }));
    expect(nomes()).toEqual(['Cartão', 'Boleto']);
  });
});
