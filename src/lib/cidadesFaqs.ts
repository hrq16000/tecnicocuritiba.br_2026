import type { CidadeFaq } from "./cidadesData";

// Fonte única dos FAQs exibidos nas cidades e no JSON-LD SSR.
// Separada do catálogo completo para evitar carregar textos locais em outras rotas.
export const CIDADES_FAQS: Record<string, CidadeFaq[]> = {
  "curitiba": [
    { question: "Vocês atendem em toda Curitiba?", answer: "Atendemos Curitiba com atendimento a domicílio ou por coleta e entrega, combinando horário pelo WhatsApp. A logística é definida conforme o bairro e o tipo de serviço." },
    { question: "Quanto custa o atendimento em Curitiba?", answer: "O diagnóstico/visita começa a partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, do deslocamento, da urgência, da complexidade e de eventuais peças. Nada é executado sem sua aprovação." },
    { question: "Dá para resolver conforme a disponibilidade da agenda?", answer: "Muitos casos simples são resolvidos na primeira visita. Reparos que exigem bancada ou peças específicas podem levar mais tempo, e você é avisado do prazo antes de aprovar." },
    { question: "Atendem empresas e escritórios em Curitiba?", answer: "Sim. Fazemos suporte pontual ou recorrente para estações de trabalho, servidores locais e rede, sob consulta, para reduzir paradas no dia a dia." },
    { question: "Vocês recuperam arquivos apagados?", answer: "Fazemos a tentativa de recuperação de dados de HD, SSD e pendrive. Recuperação não é garantida — depende do estado físico e lógico da mídia — e isso é dito com transparência antes de começar." },
    { question: "Como faço o primeiro contato?", answer: "Pelo WhatsApp. Você descreve o problema, recebe as primeiras orientações e, se fizer sentido, combinamos a avaliação do equipamento." },
  ],
  "sao-jose-pinhais": [
    { question: "O atendimento em São José dos Pinhais é a domicílio?", answer: "Sim, atendemos a domicílio ou por coleta e entrega, com horário combinado pelo WhatsApp. A escolha depende do tipo de serviço — casos de bancada seguem para a oficina." },
    { question: "Vocês dão suporte para empresas na cidade?", answer: "Sim. Fazemos suporte a estações de trabalho, servidores locais e rede, de forma pontual ou recorrente sob consulta, pensando em reduzir paradas." },
    { question: "Qual o valor do diagnóstico?", answer: "A partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças. Você aprova o valor antes da execução." },
    { question: "Atendem tanto notebook quanto desktop?", answer: "Sim, atendemos notebooks e desktops: formatação, remoção de vírus, upgrade de SSD/RAM, reparo de hardware, redes e recuperação de dados." },
    { question: "Recuperação de dados tem garantia?", answer: "Não. Recuperação de dados é sempre uma tentativa, pois depende do estado da mídia. Somos transparentes sobre as chances antes de iniciar." },
  ],
  "pinhais": [
    { question: "Vocês atendem rápido em Pinhais?", answer: "Pela proximidade com Curitiba, a logística costuma ser ágil. Combinamos o horário pelo WhatsApp; não prometemos tempo fixo de chegada porque depende de agenda e trânsito." },
    { question: "É atendimento a domicílio?", answer: "Sim, a domicílio ou por coleta e entrega. Serviços de bancada, como troca de tela e reparo de placa, são feitos na oficina com seu acompanhamento." },
    { question: "Quanto custa a visita?", answer: "A partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças, e é aprovado por você antes de tudo." },
    { question: "Fazem upgrade para SSD em Pinhais?", answer: "Sim. A troca por SSD e o aumento de memória estão entre os serviços mais pedidos, porque dão um ganho de desempenho perceptível em máquinas antigas." },
    { question: "Atendem pequenos comércios?", answer: "Sim. Damos suporte a computadores, impressoras de rede e Wi-Fi de lojas e escritórios pequenos, de forma pontual ou recorrente sob consulta." },
  ],
  "colombo": [
    { question: "Vocês atendem a domicílio em Colombo?", answer: "Sim, com atendimento a domicílio ou por coleta e entrega. O horário é combinado pelo WhatsApp e a logística depende do bairro e do tipo de serviço." },
    { question: "Qual o valor do diagnóstico em Colombo?", answer: "A partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças. Você aprova o valor antes da execução." },
    { question: "Atendem empresas e comércios em Colombo?", answer: "Sim. Fazemos suporte a estações de trabalho, rede e backup, de forma pontual ou recorrente sob consulta." },
    { question: "Dá para deixar o computador antigo mais rápido?", answer: "Na maioria dos casos, sim — a troca por SSD e o aumento de memória trazem ganho perceptível. Não prometemos porcentagem fixa; o resultado depende do hardware." },
    { question: "Vocês recuperam arquivos perdidos?", answer: "Fazemos a tentativa de recuperação de dados. Não há garantia, pois depende do estado da mídia, e explicamos as chances antes de iniciar." },
  ],
  "araucaria": [
    { question: "Vocês atendem empresas em Araucária?", answer: "Sim. Por causa do forte perfil empresarial da cidade, oferecemos suporte a estações de trabalho, servidores locais, rede e backup, de forma pontual ou recorrente sob consulta." },
    { question: "O atendimento residencial é a domicílio?", answer: "Sim, a domicílio ou por coleta e entrega, com horário combinado pelo WhatsApp. Casos de bancada seguem para a oficina com seu acompanhamento." },
    { question: "Quanto custa o diagnóstico?", answer: "A partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças, sempre aprovado por você antes." },
    { question: "Fazem upgrade e formatação?", answer: "Sim, são serviços frequentes: troca por SSD, aumento de memória e formatação com backup e programas essenciais." },
    { question: "Recuperação de dados é garantida?", answer: "Não. É sempre uma tentativa, pois depende do estado físico e lógico da mídia. Explicamos as chances com transparência antes de começar." },
  ],
  "campo-largo": [
    { question: "Vocês atendem em Campo Largo mesmo em regiões mais afastadas?", answer: "Combinamos tudo antes pelo WhatsApp para avaliar a melhor forma: atendimento a domicílio ou coleta e entrega. Não prometemos tempo fixo de chegada porque depende da localização e da agenda." },
    { question: "Qual o valor da visita técnica?", answer: "A partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças, e é aprovado por você antes da execução." },
    { question: "Fazem formatação e upgrade de SSD?", answer: "Sim, são serviços muito pedidos: formatação com backup e a troca por SSD com aumento de memória, que aceleram máquinas antigas." },
    { question: "Atendem comércios e escritórios?", answer: "Sim. Damos suporte a computadores, impressoras de rede e Wi-Fi de lojas e escritórios, de forma pontual ou recorrente sob consulta." },
    { question: "Recuperam arquivos de HD com defeito?", answer: "Fazemos a tentativa de recuperação de dados. Não há garantia, pois depende do estado da mídia, e informamos as chances antes de iniciar." },
  ],
  "piraquara": [
    { question: "Vocês atendem Piraquara mesmo longe do Centro?", answer: "Sim. Combinamos endereço, ponto de referência e janela de horário pelo WhatsApp antes de sair. Não prometemos tempo fixo de chegada porque depende da região e da agenda do dia." },
    { question: "Posso levar o equipamento até vocês?", answer: "Não trabalhamos com balcão de atendimento ao público. A logística é visita agendada no seu endereço ou coleta e entrega quando o reparo precisa de bancada." },
    { question: "Quanto custa a visita em Piraquara?", answer: "A visita/diagnóstico começa a partir de R$ 99,99 quando aplicável. O valor final depende do equipamento, deslocamento, urgência, complexidade e peças, e é aprovado por você antes da execução." },
    { question: "Dá para melhorar o Wi-Fi de uma casa comprida?", answer: "Na maioria dos casos sim. Avaliamos posição do roteador, interferência e cabeamento e indicamos se a solução é reposicionar, cabear ou usar um ponto de acesso extra — sem empurrar equipamento desnecessário." },
    { question: "Vocês recuperam arquivos de HD com defeito?", answer: "Fazemos a tentativa de recuperação. Não há garantia, porque depende do estado físico e lógico da mídia, e explicamos as chances antes de iniciar." },
  ],
  "quatro-barras": [
    { question: "Vocês atendem empresas e galpões em Quatro Barras?", answer: "Sim. Fazemos suporte pontual ou recorrente para estações de trabalho, rede e backup, sob consulta, priorizando manter a operação funcionando durante a avaliação." },
    { question: "Atendem condomínios afastados da área urbana?", answer: "Atendemos, combinando endereço e acesso antes pelo WhatsApp. Como o deslocamento varia bastante, não prometemos tempo fixo de chegada." },
    { question: "Qual o valor do atendimento?", answer: "A partir de R$ 99,99 para visita/diagnóstico quando aplicável. Peças e serviços adicionais têm valor informado e aprovado por você antes de qualquer execução." },
    { question: "Existe loja para deixar o equipamento?", answer: "Não. Não temos balcão ao público: o serviço acontece no seu endereço ou por coleta e entrega quando o reparo precisa de bancada." },
    { question: "Fazem cabeamento de rede?", answer: "Avaliamos a rede existente e indicamos o que faz sentido: reposicionar roteador, organizar pontos de cabo ou ampliar cobertura. O escopo é definido depois do diagnóstico." },
  ],
  "campo-magro": [
    { question: "Vocês atendem chácaras e endereços rurais em Campo Magro?", answer: "Sim, desde que o acesso seja combinado antes pelo WhatsApp com endereço e ponto de referência. O deslocamento influencia o valor e o horário possível, e isso é informado antes." },
    { question: "Dá para levar Wi-Fi até a área externa ou outro bloco?", answer: "Na maioria dos casos sim, avaliando cabeamento e pontos de acesso adicionais. Primeiro medimos onde o sinal cai; só depois indicamos a solução, sem vender equipamento por padrão." },
    { question: "Qual o valor da visita técnica?", answer: "A partir de R$ 99,99 quando aplicável, com valor final dependendo de equipamento, deslocamento, urgência, complexidade e peças. Nada é executado sem sua aprovação." },
    { question: "Posso deixar o equipamento em algum endereço de vocês?", answer: "Não. Trabalhamos apenas com visita agendada ou coleta e entrega no seu endereço — não há balcão ao público." },
    { question: "Fazem formatação preservando os arquivos?", answer: "Fazemos backup antes da formatação sempre que o disco permite ler os dados, e confirmamos com você o que precisa ser preservado antes de começar." },
  ],
  "almirante-tamandare": [
    { question: "Vale a pena consertar um computador antigo?", answer: "Depende do defeito. Em muitos casos, SSD e memória custam bem menos que a troca de peças principais e resolvem a lentidão. Se o reparo não compensar, avisamos antes de você gastar." },
    { question: "Como funciona o atendimento em Almirante Tamandaré?", answer: "Você descreve o problema pelo WhatsApp, combinamos visita no seu endereço ou coleta e entrega. Não há balcão de atendimento ao público." },
    { question: "Qual o valor do diagnóstico?", answer: "A partir de R$ 99,99 quando aplicável. O valor final considera equipamento, deslocamento, urgência, complexidade e peças, e é aprovado por você antes da execução." },
    { question: "Atendem comércios do bairro?", answer: "Sim. Damos suporte a PC de caixa, impressora em rede e Wi-Fi de lojas pequenas, de forma pontual ou combinada sob consulta." },
    { question: "Vocês formatam mantendo meus arquivos?", answer: "Sempre que o disco permite leitura, fazemos backup antes e confirmamos com você o que deve ser preservado. Se o disco estiver com defeito, explicamos o risco antes de continuar." },
  ],
  "fazenda-rio-grande": [
    { question: "Vocês atendem fora do horário comercial em Fazenda Rio Grande?", answer: "Trabalhamos com janela de horário combinada pelo WhatsApp e tentamos encaixar horários alternativos conforme a agenda do dia. Não garantimos horário fixo antes de confirmar." },
    { question: "Preciso levar o equipamento até Curitiba?", answer: "Não. Ou atendemos no seu endereço, ou fazemos coleta e entrega quando o reparo exige bancada. Não existe balcão para receber cliente." },
    { question: "Quanto custa o atendimento?", answer: "A partir de R$ 99,99 para visita/diagnóstico quando aplicável. Peças e serviços extras são informados e aprovados por você antes de qualquer execução." },
    { question: "O Wi-Fi não chega no segundo andar. Tem solução?", answer: "Geralmente sim. Avaliamos posição do roteador, material das paredes e possibilidade de cabo ou ponto de acesso adicional, indicando o caminho mais simples primeiro." },
    { question: "Dá para acelerar um notebook antigo?", answer: "Na maioria dos casos, trocar o HD por SSD e ampliar a memória muda a experiência de uso. Avaliamos se a máquina suporta o upgrade antes de recomendar." },
  ],
};
