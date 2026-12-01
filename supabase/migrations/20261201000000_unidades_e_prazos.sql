-- Listas cadastradas pelo administrador em Configurações:
-- 1) tipos_unidade: opções do select "Unidade" no cadastro de produto (Caixa, Pacote, Quilo…).
-- 2) prazos_pagamento: prazos que o cliente escolhe ao finalizar o pedido (À vista, 28 dias…).
--    Lista vazia = a loja não pergunta o prazo.
alter table config_empresa
  add column tipos_unidade text[] not null default '{}'
  check (coalesce(array_length(tipos_unidade, 1), 0) <= 50);

alter table config_empresa
  add column prazos_pagamento text[] not null default '{}'
  check (coalesce(array_length(prazos_pagamento, 1), 0) <= 20);
