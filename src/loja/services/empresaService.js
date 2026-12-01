import { apiLoja } from './apiLoja.js';

export const empresaService = {
  // -> { nome, logo_url, cnpj, whatsapp, endereco, email_privacidade, formas_pagamento,
  //    prazos_pagamento }
  obter() {
    return apiLoja.chamar('config-publica', {});
  },
};
