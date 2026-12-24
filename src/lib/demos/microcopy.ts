import { IDIOMA_PADRAO } from "@/lib/idioma";

/**
 * Microcópia de CHROME das skins (indicadores de scroll, rodapé, rótulos de
 * acessibilidade, "X de 5 estrelas"…) — texto fixo no COMPONENTE, não em
 * `DemoData`, então nunca passava pelo idioma da IA (ver "Idioma da IA na
 * demo" em ARCHITECTURE.md). Este módulo é o equivalente, para essas
 * strings, do que `resumirHorarios` já faz para horários: troca só a
 * APRESENTAÇÃO por raiz do BCP-47, de forma determinística e sem IA —
 * reaproveita a MESMA raiz (`idioma.split("-")[0]`) que `idiomaLabel` usa em
 * `@/lib/idioma`. Raiz sem entrada (ou idioma ausente) cai em `pt`, o mesmo
 * default de `IDIOMA_PADRAO`.
 *
 * Cada skin escolhe, entre estas chaves, só as que usa — nenhuma skin usa
 * todas. Textos de VENDA (taglines, CTAs com voz própria da skin) continuam
 * fora daqui: são conteúdo, e vivem em `DemoData`/`exemplo.ts`, não nesta
 * camada de apresentação.
 *
 * A linha divisória é o SLOT, não o assunto. Uma mensagem de WhatsApp que a
 * skin expõe como slot editável é conteúdo e fica em `DemoData`; uma que
 * está cravada no componente, sem slot nenhum, é cromo e mora aqui — senão
 * uma demo em de-CH manda o visitante abrir o WhatsApp com uma frase em
 * português, e não há onde corrigir isso.
 */

type RaizMicrocopia = "pt" | "en" | "es" | "fr" | "de" | "it" | "nl";

export interface DemoMicrocopia {
  /** Indicador de scroll em caixa alta, sem seta (ex.: lancheria "ROLE"). */
  role: string;
  pular: string;
  /**
   * Indicador de scroll em caixa alta "estilizado" (mantém o anglicismo
   * "SCROLL" também em pt-BR — voz de marca do painel da multimarcas,
   * fiel ao material bruto — mas ainda traduz nas demais raízes).
   */
  scrollEstilizado: string;
  /** Indicador de scroll em frase (ex.: barbearia2 "↓ Desça" — a seta é decorativa, fica no componente). */
  desca: string;
  /** "Todos os direitos reservados." — frase de rodapé; UPPERCASE fica a cargo do componente. */
  direitosReservados: string;
  /** `"${nota} de 5 estrelas"` — aria-label de avaliação por estrelas. */
  avaliacaoEstrelas: (nota: number) => string;
  galeria: string;
  fazerPedido: string;
  agendarHorario: string;
  /** Uma palavra só: botão na linha de cada serviço. */
  agendar: string;
  conversarNoWhatsapp: string;
  menu: string;
  fecharMenu: string;
  todos: string;
  disponivelNaVersaoCompleta: string;
  /** Fallback quando o preço fica vazio (nem prefixo nem valor) — ex.: card de imóvel sem preço informado. */
  semPreco: string;
  endereco: string;
  horario: string;
  telefone: string;
  faleComAGente: string;
  /** Rótulo neutro de uma seção de contato, quando o título dela está vazio. */
  contato: string;
  navegue: string;
  redes: string;
  /** Rótulo do botão que escolhe um item do cardápio; a CAIXA ALTA é do componente. */
  escolher: string;
  /** `aria-label` do botão de escolher um item nomeado. */
  escolherItem: (item: string) => string;
  /** `aria-label` do botão de somar um item nomeado ao pedido. */
  adicionarItem: (item: string) => string;
  /** Mensagem pronta de WhatsApp, sem item — o botão genérico de pedido. */
  pedidoMensagem: string;
  /** Mensagem pronta de WhatsApp para um item nomeado. */
  pedidoDoItem: (item: string) => string;
  /**
   * As frases que aparecem sobre a foto quando a LENTE do cardápio da
   * chapa burger abre. São decoração cravada no componente — não têm slot,
   * ninguém as edita —, e por isso são cromo: numa demo em outro idioma,
   * uma piada em português sobre a foto é só uma frase que ninguém lê.
   */
  frasesDaLente: readonly string[];
  /** Faixa de preço aberta embaixo (multimarcas): `"Até R$ 60.000"`; o valor já vem formatado. */
  faixaAte: (valor: string) => string;
  /** Faixa de preço fechada: `"R$ 60.000 a R$ 90.000"`. */
  faixaEntre: (de: string, ate: string) => string;
  /** Faixa de preço aberta em cima: `"Acima de R$ 120.000"`. */
  faixaAcima: (valor: string) => string;
  /** `aria-label` do grupo de filtros por faixa de preço. */
  faixaDePreco: string;
  /** Botão do card de veículo que leva o preço dele ao simulador (multimarcas). */
  simularEsteCarro: string;
  /** Rótulos do formulário de troca (multimarcas): marca, modelo, ano, km. */
  trocaMarca: string;
  trocaModelo: string;
  trocaAno: string;
  trocaKm: string;
  /** Mensagem de WhatsApp de avaliação SEM dado do carro (e o envio sem JavaScript). */
  trocaMensagem: string;
  /** Mensagem de WhatsApp de avaliação com a descrição do carro já montada. */
  trocaMensagemCarro: (carro: string) => string;
  /*
   * ── Multimarcas: rótulos de seção da nav (fallback quando a seção não
   * tem `rotulo`), do simulador, das rotas e das mensagens de WhatsApp
   * cravadas no componente (sem slot — por isso cromo, ver o topo).
   */
  navEstoque: string;
  navVantagens: string;
  navDestaque: string;
  navSimulador: string;
  navAvaliacao: string;
  navDepoimentos: string;
  simValorDoVeiculo: string;
  /** Rótulo da entrada com o percentual: `"ENTRADA · 20%"` (a caixa alta é do componente). */
  simEntrada: (pct: number) => string;
  simParcelas: string;
  simParcelaEstimada: string;
  /** Sufixo da parcela: `"/mês"`. */
  simPorMes: string;
  /** `"Financiado: R$ 96.000 em 48× · taxa ref. 1,49% a.m."` — valores já formatados. */
  simFinanciado: (valor: string, parcelas: number, taxa: string) => string;
  simAviso: string;
  /** Rótulo do botão quando o slot do CTA está vazio. */
  simSolicitarProposta: string;
  /** Mensagem de WhatsApp da simulação — valores já formatados com a moeda. */
  simMensagem: (veiculo: string, entrada: string, parcelas: number, parcela: string) => string;
  abrirNoWaze: string;
  abrirNoMaps: string;
  /** Mensagem genérica de WhatsApp (nav, botão flutuante). */
  maisInformacoes: string;
  /** Mensagem de WhatsApp do contato, com o nome do negócio. */
  maisInformacoesDe: (nome: string) => string;
  /** Interesse num carro do estoque — nome e preço já formatado. */
  interesseNoCarro: (carro: string, preco: string) => string;
  /** Interesse no veículo em destaque — carro e nome do negócio. */
  interesseNoDestaque: (carro: string, nome: string) => string;
  /** Carro genérico quando o destaque não tem título. */
  veiculoEmDestaque: string;
  /** Legenda do mostrador do velocímetro (conta-giros): `"RPM ×1000"`. */
  rpm: string;
  /** Parcela em destaque na lista do estoque: `"48× R$ 1.876"` (valor já formatado). */
  parcelaEm: (parcelas: number, valor: string) => string;
  /** Rótulo do preço cheio sob a parcela: `"à vista"`. */
  aVista: string;
  /** Legenda da parcela da lista: a premissa da conta (`"com 20% de entrada"`). */
  comEntrada: (pct: number) => string;
  /** Mensagem pronta de WhatsApp da advocacia (o botão que substituiu o formulário). */
  consultaMensagem: (nome: string) => string;
  /** Mensagem pronta de WhatsApp da estética: horário, nunca "consulta". */
  horarioMensagem: (nome: string) => string;
  /** Rótulo do registro no conselho da profissão (`DemoData.registroProfissional`). */
  registroProfissional: string;
  /** Aviso de rodapé da advocacia. */
  caraterInformativo: string;
}

const PT: DemoMicrocopia = {
  pular: "Pular",
  role: "ROLE",
  scrollEstilizado: "SCROLL",
  desca: "Desça",
  direitosReservados: "Todos os direitos reservados.",
  avaliacaoEstrelas: (nota) => `${nota} de 5 estrelas`,
  galeria: "Galeria",
  fazerPedido: "Fazer pedido",
  agendarHorario: "Agendar horário",
  agendar: "Agendar",
  conversarNoWhatsapp: "Conversar no WhatsApp",
  menu: "Menu",
  fecharMenu: "Fechar menu",
  todos: "Todos",
  disponivelNaVersaoCompleta: "Disponível na versão completa",
  semPreco: "Sob consulta",
  endereco: "Endereço",
  horario: "Horário",
  telefone: "Telefone",
  faleComAGente: "Fale com a gente",
  contato: "Contato",
  navegue: "Navegue",
  redes: "Redes",
  escolher: "Escolher",
  escolherItem: (item) => `Escolher ${item}`,
  adicionarItem: (item) => `Adicionar ${item}`,
  pedidoMensagem: "Olá! Gostaria de fazer um pedido.",
  pedidoDoItem: (item) => `Olá! Quero pedir: ${item}.`,
  frasesDaLente: [
    "CUIDADO, LANCHE VICIANTE!",
    "PEDE LOGO, É UMA DELÍCIA!",
    "PEDE O SEU, QUE ESSE JÁ É MEU 😏",
  ],
  faixaAte: (v) => `Até ${v}`,
  faixaEntre: (de, ate) => `${de} a ${ate}`,
  faixaAcima: (v) => `Acima de ${v}`,
  faixaDePreco: "Faixa de preço",
  simularEsteCarro: "Simular este carro",
  trocaMarca: "Marca",
  trocaModelo: "Modelo",
  trocaAno: "Ano",
  trocaKm: "Quilometragem",
  trocaMensagem: "Olá! Quero uma avaliação do meu carro.",
  trocaMensagemCarro: (carro) => `Olá! Quero avaliar meu carro na troca: ${carro}.`,
  navEstoque: "Estoque",
  navVantagens: "Vantagens",
  navDestaque: "Destaque",
  navSimulador: "Simulador",
  navAvaliacao: "Avaliação",
  navDepoimentos: "Depoimentos",
  simValorDoVeiculo: "Valor do veículo",
  simEntrada: (pct) => `Entrada · ${pct}%`,
  simParcelas: "Parcelas",
  simParcelaEstimada: "Parcela estimada",
  simPorMes: "/mês",
  simFinanciado: (valor, n, taxa) => `Financiado: ${valor} em ${n}× · taxa ref. ${taxa}% a.m.`,
  simAviso: "Valores simulados, sujeitos a análise de crédito.",
  simSolicitarProposta: "Solicitar proposta",
  simMensagem: (v, e, n, p) => `Olá! Simulei no site: veículo ${v}, entrada ${e}, ${n}x de ${p}. Quero uma proposta.`,
  abrirNoWaze: "Abrir no Waze",
  abrirNoMaps: "Abrir no Google Maps",
  maisInformacoes: "Olá! Vim pelo site e quero mais informações.",
  maisInformacoesDe: (nome) => `Olá! Vim pelo site da ${nome} e quero mais informações.`,
  interesseNoCarro: (carro, preco) => `Olá! Tenho interesse no ${carro} (${preco}). Ainda está disponível?`,
  interesseNoDestaque: (carro, nome) => `Olá! Tenho interesse no ${carro} que vi no site da ${nome}.`,
  veiculoEmDestaque: "veículo em destaque",
  rpm: "RPM ×1000",
  parcelaEm: (n, v) => `${n}× ${v}`,
  aVista: "à vista",
  comEntrada: (p) => `com ${p}% de entrada`,
  consultaMensagem: (nome) => `Olá! Vim pelo site de ${nome} e gostaria de agendar uma consulta.`,
  horarioMensagem: (nome) => `Olá! Vim pelo site de ${nome} e gostaria de agendar um horário.`,
  registroProfissional: "Registro profissional",
  caraterInformativo: "Este site tem caráter meramente informativo.",
};

const EN: DemoMicrocopia = {
  pular: "Skip",
  role: "SCROLL",
  scrollEstilizado: "SCROLL",
  desca: "Scroll",
  direitosReservados: "All rights reserved.",
  avaliacaoEstrelas: (nota) => `${nota} out of 5 stars`,
  galeria: "Gallery",
  fazerPedido: "Place order",
  agendarHorario: "Book appointment",
  agendar: "Book",
  conversarNoWhatsapp: "Chat on WhatsApp",
  menu: "Menu",
  fecharMenu: "Close menu",
  todos: "All",
  disponivelNaVersaoCompleta: "Available in the full version",
  semPreco: "Price on request",
  endereco: "Address",
  horario: "Hours",
  telefone: "Phone",
  faleComAGente: "Get in touch",
  contato: "Contact",
  navegue: "Explore",
  redes: "Social",
  escolher: "Choose",
  escolherItem: (item) => `Choose ${item}`,
  adicionarItem: (item) => `Add ${item}`,
  pedidoMensagem: "Hi! I'd like to place an order.",
  pedidoDoItem: (item) => `Hi! I'd like to order: ${item}.`,
  frasesDaLente: [
    "CAREFUL, THIS ONE IS ADDICTIVE!",
    "ORDER IT ALREADY, IT IS SO GOOD!",
    "GET YOUR OWN, THIS ONE IS MINE 😏",
  ],
  faixaAte: (v) => `Up to ${v}`,
  faixaEntre: (de, ate) => `${de} to ${ate}`,
  faixaAcima: (v) => `Over ${v}`,
  faixaDePreco: "Price range",
  simularEsteCarro: "Simulate this car",
  trocaMarca: "Make",
  trocaModelo: "Model",
  trocaAno: "Year",
  trocaKm: "Mileage",
  trocaMensagem: "Hi! I'd like my car appraised.",
  trocaMensagemCarro: (carro) => `Hi! I'd like to trade in my car: ${carro}.`,
  navEstoque: "Inventory",
  navVantagens: "Why us",
  navDestaque: "Featured",
  navSimulador: "Finance",
  navAvaliacao: "Trade-in",
  navDepoimentos: "Reviews",
  simValorDoVeiculo: "Vehicle price",
  simEntrada: (pct) => `Down payment · ${pct}%`,
  simParcelas: "Term",
  simParcelaEstimada: "Estimated payment",
  simPorMes: "/mo",
  simFinanciado: (valor, n, taxa) => `Financed: ${valor} over ${n} months · ref. rate ${taxa}%/mo`,
  simAviso: "Simulated figures, subject to credit approval.",
  simSolicitarProposta: "Request a quote",
  simMensagem: (v, e, n, p) => `Hi! I ran the numbers on your site: vehicle ${v}, down payment ${e}, ${n} payments of ${p}. I'd like a quote.`,
  abrirNoWaze: "Open in Waze",
  abrirNoMaps: "Open in Google Maps",
  maisInformacoes: "Hi! I found you through your website and would like more information.",
  maisInformacoesDe: (nome) => `Hi! I found ${nome} through your website and would like more information.`,
  interesseNoCarro: (carro, preco) => `Hi! I'm interested in the ${carro} (${preco}). Is it still available?`,
  interesseNoDestaque: (carro, nome) => `Hi! I'm interested in the ${carro} I saw on the ${nome} website.`,
  veiculoEmDestaque: "featured vehicle",
  rpm: "RPM ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "cash price",
  comEntrada: (p) => `with ${p}% down`,
  consultaMensagem: (nome) => `Hello! I found ${nome} through the website and would like to schedule a consultation.`,
  horarioMensagem: (nome) => `Hello! I found ${nome} through the website and would like to book an appointment.`,
  registroProfissional: "Professional registration",
  caraterInformativo: "This website is for information purposes only.",
};

const ES: DemoMicrocopia = {
  pular: "Omitir",
  role: "DESLIZA",
  scrollEstilizado: "SCROLL",
  desca: "Desliza",
  direitosReservados: "Todos los derechos reservados.",
  avaliacaoEstrelas: (nota) => `${nota} de 5 estrellas`,
  galeria: "Galería",
  fazerPedido: "Hacer pedido",
  agendarHorario: "Reservar horario",
  agendar: "Reservar",
  conversarNoWhatsapp: "Chatear por WhatsApp",
  menu: "Menú",
  fecharMenu: "Cerrar menú",
  todos: "Todos",
  disponivelNaVersaoCompleta: "Disponible en la versión completa",
  semPreco: "Consultar precio",
  endereco: "Dirección",
  horario: "Horario",
  telefone: "Teléfono",
  faleComAGente: "Hablemos",
  contato: "Contacto",
  navegue: "Explora",
  redes: "Redes",
  escolher: "Elegir",
  escolherItem: (item) => `Elegir ${item}`,
  adicionarItem: (item) => `Añadir ${item}`,
  pedidoMensagem: "¡Hola! Me gustaría hacer un pedido.",
  pedidoDoItem: (item) => `¡Hola! Quiero pedir: ${item}.`,
  frasesDaLente: [
    "¡CUIDADO, ESTE ENGANCHA!",
    "¡PÍDELO YA, ESTÁ BUENÍSIMO!",
    "PIDE EL TUYO, QUE ESTE YA ES MÍO 😏",
  ],
  faixaAte: (v) => `Hasta ${v}`,
  faixaEntre: (de, ate) => `De ${de} a ${ate}`,
  faixaAcima: (v) => `Más de ${v}`,
  faixaDePreco: "Rango de precio",
  simularEsteCarro: "Simular este auto",
  trocaMarca: "Marca",
  trocaModelo: "Modelo",
  trocaAno: "Año",
  trocaKm: "Kilometraje",
  trocaMensagem: "¡Hola! Quiero una tasación de mi auto.",
  trocaMensagemCarro: (carro) => `¡Hola! Quiero tasar mi auto como parte de pago: ${carro}.`,
  navEstoque: "Inventario",
  navVantagens: "Ventajas",
  navDestaque: "Destacado",
  navSimulador: "Simulador",
  navAvaliacao: "Tasación",
  navDepoimentos: "Opiniones",
  simValorDoVeiculo: "Valor del vehículo",
  simEntrada: (pct) => `Pie · ${pct}%`,
  simParcelas: "Cuotas",
  simParcelaEstimada: "Cuota estimada",
  simPorMes: "/mes",
  simFinanciado: (valor, n, taxa) => `Financiado: ${valor} en ${n} cuotas · tasa ref. ${taxa}% mensual`,
  simAviso: "Valores simulados, sujetos a aprobación de crédito.",
  simSolicitarProposta: "Solicitar propuesta",
  simMensagem: (v, e, n, p) => `¡Hola! Simulé en el sitio: vehículo ${v}, pie ${e}, ${n} cuotas de ${p}. Quiero una propuesta.`,
  abrirNoWaze: "Abrir en Waze",
  abrirNoMaps: "Abrir en Google Maps",
  maisInformacoes: "¡Hola! Vengo del sitio web y quiero más información.",
  maisInformacoesDe: (nome) => `¡Hola! Vengo del sitio de ${nome} y quiero más información.`,
  interesseNoCarro: (carro, preco) => `¡Hola! Me interesa el ${carro} (${preco}). ¿Sigue disponible?`,
  interesseNoDestaque: (carro, nome) => `¡Hola! Me interesa el ${carro} que vi en el sitio de ${nome}.`,
  veiculoEmDestaque: "vehículo destacado",
  rpm: "RPM ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "al contado",
  comEntrada: (p) => `con ${p}% de pie`,
  consultaMensagem: (nome) => `¡Hola! Vi el sitio de ${nome} y quisiera agendar una consulta.`,
  horarioMensagem: (nome) => `¡Hola! Vi el sitio de ${nome} y quisiera reservar un horario.`,
  registroProfissional: "Matrícula profesional",
  caraterInformativo: "Este sitio tiene carácter meramente informativo.",
};

const FR: DemoMicrocopia = {
  pular: "Passer",
  role: "DÉFILEZ",
  scrollEstilizado: "SCROLL",
  desca: "Défiler",
  direitosReservados: "Tous droits réservés.",
  avaliacaoEstrelas: (nota) => `${nota} sur 5 étoiles`,
  galeria: "Galerie",
  fazerPedido: "Passer commande",
  agendarHorario: "Prendre rendez-vous",
  agendar: "Réserver",
  conversarNoWhatsapp: "Discuter sur WhatsApp",
  menu: "Menu",
  fecharMenu: "Fermer le menu",
  todos: "Tous",
  disponivelNaVersaoCompleta: "Disponible dans la version complète",
  semPreco: "Prix sur demande",
  endereco: "Adresse",
  horario: "Horaires",
  telefone: "Téléphone",
  faleComAGente: "Contactez-nous",
  contato: "Contact",
  navegue: "Explorer",
  redes: "Réseaux",
  escolher: "Choisir",
  escolherItem: (item) => `Choisir ${item}`,
  adicionarItem: (item) => `Ajouter ${item}`,
  pedidoMensagem: "Bonjour ! Je voudrais passer une commande.",
  pedidoDoItem: (item) => `Bonjour ! Je voudrais commander : ${item}.`,
  frasesDaLente: [
    "ATTENTION, C'EST ADDICTIF !",
    "COMMANDE-LE VITE, C'EST UN DÉLICE !",
    "PRENDS LE TIEN, CELUI-LÀ EST À MOI 😏",
  ],
  faixaAte: (v) => `Jusqu’à ${v}`,
  faixaEntre: (de, ate) => `De ${de} à ${ate}`,
  faixaAcima: (v) => `Plus de ${v}`,
  faixaDePreco: "Fourchette de prix",
  simularEsteCarro: "Simuler ce véhicule",
  trocaMarca: "Marque",
  trocaModelo: "Modèle",
  trocaAno: "Année",
  trocaKm: "Kilométrage",
  trocaMensagem: "Bonjour ! Je voudrais faire estimer ma voiture.",
  trocaMensagemCarro: (carro) => `Bonjour ! Je voudrais faire reprendre ma voiture : ${carro}.`,
  navEstoque: "Stock",
  navVantagens: "Nos atouts",
  navDestaque: "À la une",
  navSimulador: "Simulateur",
  navAvaliacao: "Reprise",
  navDepoimentos: "Avis",
  simValorDoVeiculo: "Prix du véhicule",
  simEntrada: (pct) => `Apport · ${pct} %`,
  simParcelas: "Mensualités",
  simParcelaEstimada: "Mensualité estimée",
  simPorMes: "/mois",
  simFinanciado: (valor, n, taxa) => `Financé : ${valor} sur ${n} mois · taux de réf. ${taxa} %/mois`,
  simAviso: "Montants simulés, sous réserve d’acceptation du crédit.",
  simSolicitarProposta: "Demander une offre",
  simMensagem: (v, e, n, p) => `Bonjour ! J’ai fait une simulation sur le site : véhicule ${v}, apport ${e}, ${n} mensualités de ${p}. Je voudrais une offre.`,
  abrirNoWaze: "Ouvrir dans Waze",
  abrirNoMaps: "Ouvrir dans Google Maps",
  maisInformacoes: "Bonjour ! Je viens du site et je voudrais plus d’informations.",
  maisInformacoesDe: (nome) => `Bonjour ! Je viens du site de ${nome} et je voudrais plus d’informations.`,
  interesseNoCarro: (carro, preco) => `Bonjour ! Le ${carro} (${preco}) m’intéresse. Est-il toujours disponible ?`,
  interesseNoDestaque: (carro, nome) => `Bonjour ! Le ${carro} vu sur le site de ${nome} m’intéresse.`,
  veiculoEmDestaque: "véhicule à la une",
  rpm: "TR/MIN ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "au comptant",
  comEntrada: (p) => `avec ${p} % d’apport`,
  consultaMensagem: (nome) => `Bonjour ! J’ai vu le site de ${nome} et je souhaite prendre rendez-vous.`,
  horarioMensagem: (nome) => `Bonjour ! J’ai vu le site de ${nome} et je voudrais réserver un créneau.`,
  registroProfissional: "Inscription professionnelle",
  caraterInformativo: "Ce site est fourni à titre purement informatif.",
};

const DE: DemoMicrocopia = {
  pular: "Überspringen",
  role: "SCROLLEN",
  scrollEstilizado: "SCROLL",
  desca: "Scrollen",
  direitosReservados: "Alle Rechte vorbehalten.",
  avaliacaoEstrelas: (nota) => `${nota} von 5 Sternen`,
  galeria: "Galerie",
  fazerPedido: "Bestellen",
  agendarHorario: "Termin buchen",
  agendar: "Buchen",
  conversarNoWhatsapp: "Auf WhatsApp chatten",
  menu: "Menü",
  fecharMenu: "Menü schließen",
  todos: "Alle",
  disponivelNaVersaoCompleta: "Verfügbar in der Vollversion",
  semPreco: "Preis auf Anfrage",
  endereco: "Adresse",
  horario: "Öffnungszeiten",
  telefone: "Telefon",
  faleComAGente: "Kontaktieren Sie uns",
  contato: "Kontakt",
  navegue: "Entdecken",
  redes: "Social Media",
  escolher: "Auswählen",
  escolherItem: (item) => `${item} auswählen`,
  adicionarItem: (item) => `${item} hinzufügen`,
  pedidoMensagem: "Hallo! Ich möchte gerne bestellen.",
  pedidoDoItem: (item) => `Hallo! Ich möchte bestellen: ${item}.`,
  frasesDaLente: [
    "VORSICHT, MACHT SÜCHTIG!",
    "BESTELL IHN, ER IST EIN TRAUM!",
    "HOL DIR DEINEN, DER HIER IST MEINER 😏",
  ],
  faixaAte: (v) => `Bis ${v}`,
  faixaEntre: (de, ate) => `${de} bis ${ate}`,
  faixaAcima: (v) => `Über ${v}`,
  faixaDePreco: "Preisspanne",
  simularEsteCarro: "Dieses Auto berechnen",
  trocaMarca: "Marke",
  trocaModelo: "Modell",
  trocaAno: "Baujahr",
  trocaKm: "Kilometerstand",
  trocaMensagem: "Hallo! Ich möchte mein Auto bewerten lassen.",
  trocaMensagemCarro: (carro) => `Hallo! Ich möchte mein Auto in Zahlung geben: ${carro}.`,
  navEstoque: "Bestand",
  navVantagens: "Vorteile",
  navDestaque: "Highlight",
  navSimulador: "Rechner",
  navAvaliacao: "Inzahlungnahme",
  navDepoimentos: "Bewertungen",
  simValorDoVeiculo: "Fahrzeugpreis",
  simEntrada: (pct) => `Anzahlung · ${pct} %`,
  simParcelas: "Laufzeit",
  simParcelaEstimada: "Geschätzte Rate",
  simPorMes: "/Monat",
  simFinanciado: (valor, n, taxa) => `Finanziert: ${valor} über ${n} Monate · Ref.-Zins ${taxa} %/Monat`,
  simAviso: "Simulierte Werte, vorbehaltlich Bonitätsprüfung.",
  simSolicitarProposta: "Angebot anfordern",
  simMensagem: (v, e, n, p) => `Hallo! Ich habe auf der Website gerechnet: Fahrzeug ${v}, Anzahlung ${e}, ${n} Raten à ${p}. Ich möchte ein Angebot.`,
  abrirNoWaze: "In Waze öffnen",
  abrirNoMaps: "In Google Maps öffnen",
  maisInformacoes: "Hallo! Ich komme von der Website und hätte gerne mehr Informationen.",
  maisInformacoesDe: (nome) => `Hallo! Ich komme von der Website von ${nome} und hätte gerne mehr Informationen.`,
  interesseNoCarro: (carro, preco) => `Hallo! Ich interessiere mich für den ${carro} (${preco}). Ist er noch verfügbar?`,
  interesseNoDestaque: (carro, nome) => `Hallo! Ich interessiere mich für den ${carro} von der Website von ${nome}.`,
  veiculoEmDestaque: "Fahrzeug im Highlight",
  rpm: "U/MIN ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "Barpreis",
  comEntrada: (p) => `mit ${p} % Anzahlung`,
  consultaMensagem: (nome) => `Guten Tag! Ich habe die Website von ${nome} gesehen und möchte einen Beratungstermin vereinbaren.`,
  horarioMensagem: (nome) => `Guten Tag! Ich habe die Website von ${nome} gesehen und möchte einen Termin vereinbaren.`,
  registroProfissional: "Berufsregister",
  caraterInformativo: "Diese Website dient ausschliesslich der Information.",
};

const IT: DemoMicrocopia = {
  pular: "Salta",
  role: "SCORRI",
  scrollEstilizado: "SCROLL",
  desca: "Scorri",
  direitosReservados: "Tutti i diritti riservati.",
  avaliacaoEstrelas: (nota) => `${nota} su 5 stelle`,
  galeria: "Galleria",
  fazerPedido: "Ordina ora",
  agendarHorario: "Prenota un appuntamento",
  agendar: "Prenota",
  conversarNoWhatsapp: "Chatta su WhatsApp",
  menu: "Menu",
  fecharMenu: "Chiudi menu",
  todos: "Tutti",
  disponivelNaVersaoCompleta: "Disponibile nella versione completa",
  semPreco: "Prezzo su richiesta",
  endereco: "Indirizzo",
  horario: "Orario",
  telefone: "Telefono",
  faleComAGente: "Contattaci",
  contato: "Contatti",
  navegue: "Esplora",
  redes: "Social",
  escolher: "Scegli",
  escolherItem: (item) => `Scegli ${item}`,
  adicionarItem: (item) => `Aggiungi ${item}`,
  pedidoMensagem: "Ciao! Vorrei fare un ordine.",
  pedidoDoItem: (item) => `Ciao! Vorrei ordinare: ${item}.`,
  frasesDaLente: [
    "ATTENZIONE, CREA DIPENDENZA!",
    "ORDINALO SUBITO, È UNA DELIZIA!",
    "PRENDI IL TUO, QUESTO È GIÀ MIO 😏",
  ],
  faixaAte: (v) => `Fino a ${v}`,
  faixaEntre: (de, ate) => `Da ${de} a ${ate}`,
  faixaAcima: (v) => `Oltre ${v}`,
  faixaDePreco: "Fascia di prezzo",
  simularEsteCarro: "Simula questa auto",
  trocaMarca: "Marca",
  trocaModelo: "Modello",
  trocaAno: "Anno",
  trocaKm: "Chilometraggio",
  trocaMensagem: "Ciao! Vorrei una valutazione della mia auto.",
  trocaMensagemCarro: (carro) => `Ciao! Vorrei dare la mia auto in permuta: ${carro}.`,
  navEstoque: "Parco auto",
  navVantagens: "Vantaggi",
  navDestaque: "In evidenza",
  navSimulador: "Simulatore",
  navAvaliacao: "Valutazione",
  navDepoimentos: "Recensioni",
  simValorDoVeiculo: "Prezzo del veicolo",
  simEntrada: (pct) => `Anticipo · ${pct}%`,
  simParcelas: "Rate",
  simParcelaEstimada: "Rata stimata",
  simPorMes: "/mese",
  simFinanciado: (valor, n, taxa) => `Finanziato: ${valor} in ${n} rate · tasso rif. ${taxa}% mensile`,
  simAviso: "Valori simulati, soggetti ad approvazione del credito.",
  simSolicitarProposta: "Richiedi un preventivo",
  simMensagem: (v, e, n, p) => `Ciao! Ho fatto una simulazione sul sito: veicolo ${v}, anticipo ${e}, ${n} rate da ${p}. Vorrei un preventivo.`,
  abrirNoWaze: "Apri in Waze",
  abrirNoMaps: "Apri in Google Maps",
  maisInformacoes: "Ciao! Vengo dal sito e vorrei più informazioni.",
  maisInformacoesDe: (nome) => `Ciao! Vengo dal sito di ${nome} e vorrei più informazioni.`,
  interesseNoCarro: (carro, preco) => `Ciao! Mi interessa la ${carro} (${preco}). È ancora disponibile?`,
  interesseNoDestaque: (carro, nome) => `Ciao! Mi interessa la ${carro} vista sul sito di ${nome}.`,
  veiculoEmDestaque: "veicolo in evidenza",
  rpm: "GIRI ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "in contanti",
  comEntrada: (p) => `con ${p}% di anticipo`,
  consultaMensagem: (nome) => `Buongiorno! Ho visto il sito di ${nome} e vorrei fissare una consulenza.`,
  horarioMensagem: (nome) => `Buongiorno! Ho visto il sito di ${nome} e vorrei prenotare un appuntamento.`,
  registroProfissional: "Iscrizione professionale",
  caraterInformativo: "Questo sito ha carattere puramente informativo.",
};

const NL: DemoMicrocopia = {
  pular: "Overslaan",
  role: "SCROLL",
  scrollEstilizado: "SCROLL",
  desca: "Scrollen",
  direitosReservados: "Alle rechten voorbehouden.",
  avaliacaoEstrelas: (nota) => `${nota} van 5 sterren`,
  galeria: "Galerij",
  fazerPedido: "Bestellen",
  agendarHorario: "Afspraak maken",
  agendar: "Boeken",
  conversarNoWhatsapp: "Chatten via WhatsApp",
  menu: "Menu",
  fecharMenu: "Menu sluiten",
  todos: "Alle",
  disponivelNaVersaoCompleta: "Beschikbaar in de volledige versie",
  semPreco: "Prijs op aanvraag",
  endereco: "Adres",
  horario: "Openingstijden",
  telefone: "Telefoon",
  faleComAGente: "Neem contact op",
  contato: "Contact",
  navegue: "Ontdek",
  redes: "Social",
  escolher: "Kiezen",
  escolherItem: (item) => `${item} kiezen`,
  adicionarItem: (item) => `${item} toevoegen`,
  pedidoMensagem: "Hallo! Ik wil graag een bestelling plaatsen.",
  pedidoDoItem: (item) => `Hallo! Ik wil graag bestellen: ${item}.`,
  frasesDaLente: [
    "PAS OP, DIT IS VERSLAVEND!",
    "BESTEL SNEL, HIJ IS HEERLIJK!",
    "HAAL JE EIGEN, DEZE IS VAN MIJ 😏",
  ],
  faixaAte: (v) => `Tot ${v}`,
  faixaEntre: (de, ate) => `${de} tot ${ate}`,
  faixaAcima: (v) => `Boven ${v}`,
  faixaDePreco: "Prijsklasse",
  simularEsteCarro: "Deze auto berekenen",
  trocaMarca: "Merk",
  trocaModelo: "Model",
  trocaAno: "Bouwjaar",
  trocaKm: "Kilometerstand",
  trocaMensagem: "Hallo! Ik wil mijn auto laten taxeren.",
  trocaMensagemCarro: (carro) => `Hallo! Ik wil mijn auto inruilen: ${carro}.`,
  navEstoque: "Voorraad",
  navVantagens: "Voordelen",
  navDestaque: "Uitgelicht",
  navSimulador: "Rekentool",
  navAvaliacao: "Inruil",
  navDepoimentos: "Reviews",
  simValorDoVeiculo: "Prijs van de auto",
  simEntrada: (pct) => `Aanbetaling · ${pct}%`,
  simParcelas: "Looptijd",
  simParcelaEstimada: "Geschat maandbedrag",
  simPorMes: "/maand",
  simFinanciado: (valor, n, taxa) => `Gefinancierd: ${valor} in ${n} maanden · ref.-rente ${taxa}%/maand`,
  simAviso: "Gesimuleerde bedragen, onder voorbehoud van kredietgoedkeuring.",
  simSolicitarProposta: "Offerte aanvragen",
  simMensagem: (v, e, n, p) => `Hallo! Ik heb op de site gerekend: auto ${v}, aanbetaling ${e}, ${n} termijnen van ${p}. Graag een offerte.`,
  abrirNoWaze: "Openen in Waze",
  abrirNoMaps: "Openen in Google Maps",
  maisInformacoes: "Hallo! Ik kom via de website en wil graag meer informatie.",
  maisInformacoesDe: (nome) => `Hallo! Ik kom via de website van ${nome} en wil graag meer informatie.`,
  interesseNoCarro: (carro, preco) => `Hallo! Ik heb interesse in de ${carro} (${preco}). Is hij nog beschikbaar?`,
  interesseNoDestaque: (carro, nome) => `Hallo! Ik heb interesse in de ${carro} op de website van ${nome}.`,
  veiculoEmDestaque: "uitgelichte auto",
  rpm: "TPM ×1000",
  parcelaEm: (n, v) => `${n} × ${v}`,
  aVista: "contant",
  comEntrada: (p) => `met ${p}% aanbetaling`,
  consultaMensagem: (nome) => `Hallo! Ik zag de website van ${nome} en wil graag een consult plannen.`,
  horarioMensagem: (nome) => `Hallo! Ik zag de website van ${nome} en wil graag een afspraak maken.`,
  registroProfissional: "Beroepsregistratie",
  caraterInformativo: "Deze website is uitsluitend informatief.",
};

const MICROCOPIA_POR_RAIZ: Record<RaizMicrocopia, DemoMicrocopia> = {
  pt: PT,
  en: EN,
  es: ES,
  fr: FR,
  de: DE,
  it: IT,
  nl: NL,
};

/**
 * Microcópia de chrome no idioma-alvo da demo (BCP-47, ver
 * `idiomaEfetivoDemo`). Mesma regra de fallback do resto do sistema: raiz
 * sem entrada (ou idioma ausente — ex.: skin renderizada sem `idioma`, como
 * o preview antigo/testes) cai no default `pt`.
 */
export function microcopiaDemo(idioma: string | undefined): DemoMicrocopia {
  const raiz = (idioma ?? IDIOMA_PADRAO).split("-")[0] as RaizMicrocopia;
  return MICROCOPIA_POR_RAIZ[raiz] ?? PT;
}

/*
 * ── MODO APRESENTAÇÃO ────────────────────────────────────────────────────
 *
 * Os textos da folha do cliente e do painel do dono (src/lib/simulacao).
 * Export SEPARADO de `DemoMicrocopia` por dois motivos: a camada só carrega
 * com segredo na URL, e assim o pacote da demo comum não leva estes textos;
 * e eles atravessam do servidor para o navegador como props — por isso são
 * todos texto puro, com `{chave}` no lugar de função (ver
 * `preencher` em lib/simulacao/texto.ts).
 */

/** O que muda com o vocabulário do nicho (ver lib/simulacao/nichos.ts). */
export interface MicrocopiaVocabulario {
  /** Título da folha. */
  titulo: string;
  /** Rótulo da lista de itens. */
  item: string;
  /** Botão final. */
  acao: string;
  /** Título da confirmação. */
  feito: string;
  /** Legenda do número grande do painel, no plural e no singular. */
  novos: string;
  novo: string;
}

export interface MicrocopiaSimulacao {
  demonstracao: string;
  /** Nome fixo de quem agenda — nunca é perguntado. */
  clienteTeste: string;
  /** Item único quando a demo não tem lista de serviços. */
  atendimento: string;
  /**
   * Ocupa o lugar do WhatsApp que o lead não tem, só na apresentação. TEM
   * de conter exatamente UM dígito: as skins extraem os dígitos para montar
   * o link do botão, e a que escreve o campo na página mostra esta frase.
   */
  semWhatsapp: string;
  vocabulario: Record<"horario" | "visita" | "testdrive" | "retirada" | "consulta", MicrocopiaVocabulario>;
  profissional: string;
  qualquerProfissional: string;
  dia: string;
  hora: string;
  hoje: string;
  amanha: string;
  emNomeDe: string;
  semHorarios: string;
  preenchido: string;
  passou: string;
  limite: string;
  enviando: string;
  guardado: string;
  aguardando: string;
  confirmado: string;
  remarcado: string;
  recusado: string;
  cancelado: string;
  recusadoTexto: string;
  escolherOutro: string;
  agendarOutro: string;
  fechar: string;
  voltarAoSite: string;
  encerradaTitulo: string;
  encerradaTexto: string;
  notificacao: string;
  notificacaoToque: string;
  painel: {
    chegou: string;
    vazioNovos: string;
    proximos: string;
    vazioProximos: string;
    confirmar: string;
    remarcar: string;
    recusar: string;
    novoHorario: string;
    cancelar: string;
    antes: string;
    exemplo: string;
    ativarSom: string;
    somAtivo: string;
    conectado: string;
    desconectado: string;
    reconectando: string;
    guardadas: string;
  };
}

const SIM_PT: MicrocopiaSimulacao = {
  demonstracao: "Demonstração",
  clienteTeste: "Cliente teste",
  atendimento: "Atendimento",
  semWhatsapp: "Agende em 1 minuto",
  vocabulario: {
    horario: { titulo: "Escolha seu horário", item: "Serviço", acao: "Agendar", feito: "Agendado", novos: "agendamentos novos", novo: "agendamento novo" },
    visita: { titulo: "Agende sua visita", item: "O que você quer ver", acao: "Marcar visita", feito: "Visita marcada", novos: "visitas novas", novo: "visita nova" },
    retirada: { titulo: "Agende sua retirada", item: "O que vai querer", acao: "Agendar retirada", feito: "Retirada agendada", novos: "retiradas novas", novo: "retirada nova" },
    testdrive: { titulo: "Agende seu test-drive", item: "Carro", acao: "Agendar test-drive", feito: "Test-drive agendado", novos: "test-drives novos", novo: "test-drive novo" },
    consulta: { titulo: "Agende sua consulta", item: "Assunto", acao: "Agendar consulta", feito: "Consulta agendada", novos: "consultas novas", novo: "consulta nova" },
  },
  profissional: "Com quem",
  qualquerProfissional: "Quem estiver livre",
  dia: "Dia",
  hora: "Horário",
  hoje: "Hoje",
  amanha: "Amanhã",
  emNomeDe: "Em nome de {nome}",
  semHorarios: "Sem horário livre neste dia. Escolha outro.",
  preenchido: "Esse horário acabou de ser preenchido. Escolha outro.",
  passou: "Esse horário já passou. Escolha outro.",
  limite: "Esta apresentação chegou ao limite de ações.",
  enviando: "Enviando",
  guardado: "Sem sinal. Vai assim que a conexão voltar.",
  aguardando: "Aguardando confirmação",
  confirmado: "Confirmado",
  remarcado: "Remarcado",
  recusado: "Horário recusado",
  cancelado: "Cancelado",
  recusadoTexto: "Não dá para atender nesse horário. Escolha outro.",
  escolherOutro: "Escolher outro horário",
  agendarOutro: "Agendar mais um",
  fechar: "Fechar",
  voltarAoSite: "Voltar ao site",
  encerradaTitulo: "Apresentação encerrada",
  encerradaTexto: "Esta demonstração terminou. Para ver de novo, peça outro link.",
  notificacao: "É isto que chega no seu celular",
  notificacaoToque: "Toque para abrir o painel",
  painel: {
    chegou: "Acabou de chegar",
    vazioNovos: "O que o cliente marcar no site aparece aqui na hora.",
    proximos: "Próximos horários",
    vazioProximos: "Nenhum horário marcado.",
    confirmar: "Confirmar",
    remarcar: "Remarcar",
    recusar: "Recusar",
    novoHorario: "Novo horário",
    cancelar: "Cancelar",
    antes: "antes: {quando}",
    exemplo: "exemplo",
    ativarSom: "Ativar som",
    somAtivo: "Som ativado",
    conectado: "Celular do cliente conectado",
    desconectado: "Esperando o celular do cliente",
    reconectando: "Reconectando",
    guardadas: "Suas ações ficam guardadas e seguem quando o sinal voltar.",
  },
};

const SIM_EN: MicrocopiaSimulacao = {
  demonstracao: "Demo",
  clienteTeste: "Test customer",
  atendimento: "Appointment",
  semWhatsapp: "Book in 1 minute",
  vocabulario: {
    horario: { titulo: "Pick your time", item: "Service", acao: "Book", feito: "Booked", novos: "new bookings", novo: "new booking" },
    visita: { titulo: "Book your viewing", item: "What you want to see", acao: "Book viewing", feito: "Viewing booked", novos: "new viewings", novo: "new viewing" },
    retirada: { titulo: "Schedule your pickup", item: "What you'll have", acao: "Schedule pickup", feito: "Pickup scheduled", novos: "new pickups", novo: "new pickup" },
    testdrive: { titulo: "Book your test drive", item: "Car", acao: "Book test drive", feito: "Test drive booked", novos: "new test drives", novo: "new test drive" },
    consulta: { titulo: "Book your consultation", item: "Subject", acao: "Book consultation", feito: "Consultation booked", novos: "new consultations", novo: "new consultation" },
  },
  profissional: "With",
  qualquerProfissional: "Whoever is free",
  dia: "Day",
  hora: "Time",
  hoje: "Today",
  amanha: "Tomorrow",
  emNomeDe: "Booked for {nome}",
  semHorarios: "No free times on this day. Pick another.",
  preenchido: "That time was just taken. Pick another.",
  passou: "That time has already passed. Pick another.",
  limite: "This demo has reached its action limit.",
  enviando: "Sending",
  guardado: "No signal. It will go through once you're back online.",
  aguardando: "Awaiting confirmation",
  confirmado: "Confirmed",
  remarcado: "Rescheduled",
  recusado: "Time declined",
  cancelado: "Cancelled",
  recusadoTexto: "We can't take you at that time. Pick another.",
  escolherOutro: "Pick another time",
  agendarOutro: "Book another",
  fechar: "Close",
  voltarAoSite: "Back to the site",
  encerradaTitulo: "Demo ended",
  encerradaTexto: "This demo is over. Ask for a new link to see it again.",
  notificacao: "This is what reaches your phone",
  notificacaoToque: "Tap to open your panel",
  painel: {
    chegou: "Just in",
    vazioNovos: "Whatever customers book on the site shows up here right away.",
    proximos: "Coming up",
    vazioProximos: "Nothing booked yet.",
    confirmar: "Confirm",
    remarcar: "Reschedule",
    recusar: "Decline",
    novoHorario: "New time",
    cancelar: "Cancel",
    antes: "was: {quando}",
    exemplo: "example",
    ativarSom: "Turn on sound",
    somAtivo: "Sound on",
    conectado: "Customer's phone connected",
    desconectado: "Waiting for the customer's phone",
    reconectando: "Reconnecting",
    guardadas: "Your actions are saved and will go through when the signal returns.",
  },
};

const SIM_ES: MicrocopiaSimulacao = {
  demonstracao: "Demostración",
  clienteTeste: "Cliente de prueba",
  atendimento: "Atención",
  semWhatsapp: "Reserva en 1 minuto",
  vocabulario: {
    horario: { titulo: "Elige tu horario", item: "Servicio", acao: "Reservar", feito: "Reservado", novos: "reservas nuevas", novo: "reserva nueva" },
    visita: { titulo: "Reserva tu visita", item: "Qué quieres ver", acao: "Reservar visita", feito: "Visita reservada", novos: "visitas nuevas", novo: "visita nueva" },
    retirada: { titulo: "Programa tu recogida", item: "Qué vas a pedir", acao: "Programar recogida", feito: "Recogida programada", novos: "recogidas nuevas", novo: "recogida nueva" },
    testdrive: { titulo: "Reserva tu prueba de manejo", item: "Coche", acao: "Reservar prueba", feito: "Prueba reservada", novos: "pruebas nuevas", novo: "prueba nueva" },
    consulta: { titulo: "Reserva tu consulta", item: "Asunto", acao: "Reservar consulta", feito: "Consulta reservada", novos: "consultas nuevas", novo: "consulta nueva" },
  },
  profissional: "Con quién",
  qualquerProfissional: "Quien esté libre",
  dia: "Día",
  hora: "Hora",
  hoje: "Hoy",
  amanha: "Mañana",
  emNomeDe: "A nombre de {nome}",
  semHorarios: "No quedan horas libres ese día. Elige otro.",
  preenchido: "Esa hora se acaba de ocupar. Elige otra.",
  passou: "Esa hora ya pasó. Elige otra.",
  limite: "Esta demostración llegó a su límite de acciones.",
  enviando: "Enviando",
  guardado: "Sin señal. Se enviará cuando vuelva la conexión.",
  aguardando: "Esperando confirmación",
  confirmado: "Confirmado",
  remarcado: "Reprogramado",
  recusado: "Horario rechazado",
  cancelado: "Cancelado",
  recusadoTexto: "No podemos atenderte a esa hora. Elige otra.",
  escolherOutro: "Elegir otra hora",
  agendarOutro: "Reservar otro",
  fechar: "Cerrar",
  voltarAoSite: "Volver al sitio",
  encerradaTitulo: "Demostración finalizada",
  encerradaTexto: "Esta demostración terminó. Pide otro enlace para verla de nuevo.",
  notificacao: "Esto es lo que llega a tu móvil",
  notificacaoToque: "Toca para abrir el panel",
  painel: {
    chegou: "Acaba de llegar",
    vazioNovos: "Lo que el cliente reserve en el sitio aparece aquí al instante.",
    proximos: "Próximas horas",
    vazioProximos: "No hay nada reservado.",
    confirmar: "Confirmar",
    remarcar: "Reprogramar",
    recusar: "Rechazar",
    novoHorario: "Nueva hora",
    cancelar: "Cancelar",
    antes: "antes: {quando}",
    exemplo: "ejemplo",
    ativarSom: "Activar sonido",
    somAtivo: "Sonido activado",
    conectado: "Móvil del cliente conectado",
    desconectado: "Esperando el móvil del cliente",
    reconectando: "Reconectando",
    guardadas: "Tus acciones quedan guardadas y se envían cuando vuelva la señal.",
  },
};

const SIM_FR: MicrocopiaSimulacao = {
  demonstracao: "Démonstration",
  clienteTeste: "Client test",
  atendimento: "Rendez-vous",
  semWhatsapp: "Réservez en 1 minute",
  vocabulario: {
    horario: { titulo: "Choisissez votre créneau", item: "Prestation", acao: "Réserver", feito: "C'est réservé", novos: "nouvelles réservations", novo: "nouvelle réservation" },
    visita: { titulo: "Réservez votre visite", item: "Ce que vous voulez voir", acao: "Réserver la visite", feito: "Visite réservée", novos: "nouvelles visites", novo: "nouvelle visite" },
    retirada: { titulo: "Planifiez votre retrait", item: "Votre choix", acao: "Planifier le retrait", feito: "Retrait planifié", novos: "nouveaux retraits", novo: "nouveau retrait" },
    testdrive: { titulo: "Réservez votre essai", item: "Voiture", acao: "Réserver l'essai", feito: "Essai réservé", novos: "nouveaux essais", novo: "nouvel essai" },
    consulta: { titulo: "Prenez rendez-vous", item: "Objet", acao: "Prendre rendez-vous", feito: "Rendez-vous pris", novos: "nouveaux rendez-vous", novo: "nouveau rendez-vous" },
  },
  profissional: "Avec",
  qualquerProfissional: "La première personne libre",
  dia: "Jour",
  hora: "Heure",
  hoje: "Aujourd'hui",
  amanha: "Demain",
  emNomeDe: "Au nom de {nome}",
  semHorarios: "Plus de créneau ce jour-là. Choisissez-en un autre.",
  preenchido: "Ce créneau vient d'être pris. Choisissez-en un autre.",
  passou: "Ce créneau est déjà passé. Choisissez-en un autre.",
  limite: "Cette démonstration a atteint sa limite d'actions.",
  enviando: "Envoi",
  guardado: "Pas de réseau. L'envoi se fera au retour de la connexion.",
  aguardando: "En attente de confirmation",
  confirmado: "Confirmé",
  remarcado: "Reporté",
  recusado: "Créneau refusé",
  cancelado: "Annulé",
  recusadoTexto: "Impossible de vous recevoir à cette heure. Choisissez-en une autre.",
  escolherOutro: "Choisir un autre créneau",
  agendarOutro: "Réserver à nouveau",
  fechar: "Fermer",
  voltarAoSite: "Retour au site",
  encerradaTitulo: "Démonstration terminée",
  encerradaTexto: "Cette démonstration est terminée. Demandez un nouveau lien pour la revoir.",
  notificacao: "Voici ce que reçoit votre téléphone",
  notificacaoToque: "Touchez pour ouvrir le tableau de bord",
  painel: {
    chegou: "Vient d'arriver",
    vazioNovos: "Ce que le client réserve sur le site s'affiche ici aussitôt.",
    proximos: "À venir",
    vazioProximos: "Rien de réservé.",
    confirmar: "Confirmer",
    remarcar: "Reporter",
    recusar: "Refuser",
    novoHorario: "Nouveau créneau",
    cancelar: "Annuler",
    antes: "avant : {quando}",
    exemplo: "exemple",
    ativarSom: "Activer le son",
    somAtivo: "Son activé",
    conectado: "Téléphone du client connecté",
    desconectado: "En attente du téléphone du client",
    reconectando: "Reconnexion",
    guardadas: "Vos actions sont gardées et partiront au retour du réseau.",
  },
};

const SIM_DE: MicrocopiaSimulacao = {
  demonstracao: "Vorführung",
  clienteTeste: "Testkunde",
  atendimento: "Termin",
  semWhatsapp: "In 1 Minute buchen",
  vocabulario: {
    horario: { titulo: "Wählen Sie Ihren Termin", item: "Leistung", acao: "Termin buchen", feito: "Gebucht", novos: "neue Termine", novo: "neuer Termin" },
    visita: { titulo: "Besichtigung buchen", item: "Was möchten Sie sehen", acao: "Besichtigung buchen", feito: "Besichtigung gebucht", novos: "neue Besichtigungen", novo: "neue Besichtigung" },
    retirada: { titulo: "Abholung planen", item: "Ihre Auswahl", acao: "Abholung planen", feito: "Abholung geplant", novos: "neue Abholungen", novo: "neue Abholung" },
    testdrive: { titulo: "Probefahrt buchen", item: "Fahrzeug", acao: "Probefahrt buchen", feito: "Probefahrt gebucht", novos: "neue Probefahrten", novo: "neue Probefahrt" },
    consulta: { titulo: "Beratung buchen", item: "Thema", acao: "Beratung buchen", feito: "Beratung gebucht", novos: "neue Beratungen", novo: "neue Beratung" },
  },
  profissional: "Bei wem",
  qualquerProfissional: "Wer gerade frei ist",
  dia: "Tag",
  hora: "Uhrzeit",
  hoje: "Heute",
  amanha: "Morgen",
  emNomeDe: "Auf den Namen {nome}",
  semHorarios: "An diesem Tag ist nichts frei. Bitte wählen Sie einen anderen.",
  preenchido: "Dieser Termin wurde gerade vergeben. Bitte wählen Sie einen anderen.",
  passou: "Dieser Termin ist schon vorbei. Bitte wählen Sie einen anderen.",
  limite: "Diese Vorführung hat ihr Aktionslimit erreicht.",
  enviando: "Wird gesendet",
  guardado: "Kein Netz. Wird gesendet, sobald die Verbindung zurück ist.",
  aguardando: "Wartet auf Bestätigung",
  confirmado: "Bestätigt",
  remarcado: "Verschoben",
  recusado: "Termin abgelehnt",
  cancelado: "Storniert",
  recusadoTexto: "Zu dieser Zeit geht es leider nicht. Bitte wählen Sie eine andere.",
  escolherOutro: "Anderen Termin wählen",
  agendarOutro: "Noch einen buchen",
  fechar: "Schließen",
  voltarAoSite: "Zurück zur Website",
  encerradaTitulo: "Vorführung beendet",
  encerradaTexto: "Diese Vorführung ist vorbei. Bitten Sie um einen neuen Link.",
  notificacao: "Das kommt auf Ihrem Handy an",
  notificacaoToque: "Tippen, um die Übersicht zu öffnen",
  painel: {
    chegou: "Gerade eingegangen",
    vazioNovos: "Was Kunden auf der Website buchen, erscheint hier sofort.",
    proximos: "Nächste Termine",
    vazioProximos: "Noch nichts gebucht.",
    confirmar: "Bestätigen",
    remarcar: "Verschieben",
    recusar: "Ablehnen",
    novoHorario: "Neuer Termin",
    cancelar: "Abbrechen",
    antes: "vorher: {quando}",
    exemplo: "Beispiel",
    ativarSom: "Ton einschalten",
    somAtivo: "Ton ist an",
    conectado: "Handy des Kunden verbunden",
    desconectado: "Warten auf das Handy des Kunden",
    reconectando: "Verbindung wird wiederhergestellt",
    guardadas: "Ihre Aktionen bleiben gespeichert und werden gesendet, sobald das Netz zurück ist.",
  },
};

const SIM_IT: MicrocopiaSimulacao = {
  demonstracao: "Dimostrazione",
  clienteTeste: "Cliente di prova",
  atendimento: "Appuntamento",
  semWhatsapp: "Prenota in 1 minuto",
  vocabulario: {
    horario: { titulo: "Scegli il tuo orario", item: "Servizio", acao: "Prenota", feito: "Prenotato", novos: "nuove prenotazioni", novo: "nuova prenotazione" },
    visita: { titulo: "Prenota la tua visita", item: "Cosa vuoi vedere", acao: "Prenota visita", feito: "Visita prenotata", novos: "nuove visite", novo: "nuova visita" },
    retirada: { titulo: "Programma il ritiro", item: "Cosa prendi", acao: "Programma il ritiro", feito: "Ritiro programmato", novos: "nuovi ritiri", novo: "nuovo ritiro" },
    testdrive: { titulo: "Prenota il tuo test drive", item: "Auto", acao: "Prenota test drive", feito: "Test drive prenotato", novos: "nuovi test drive", novo: "nuovo test drive" },
    consulta: { titulo: "Prenota la consulenza", item: "Argomento", acao: "Prenota consulenza", feito: "Consulenza prenotata", novos: "nuove consulenze", novo: "nuova consulenza" },
  },
  profissional: "Con chi",
  qualquerProfissional: "Chi è libero",
  dia: "Giorno",
  hora: "Ora",
  hoje: "Oggi",
  amanha: "Domani",
  emNomeDe: "A nome di {nome}",
  semHorarios: "Nessun orario libero in questo giorno. Scegline un altro.",
  preenchido: "Questo orario è appena stato preso. Scegline un altro.",
  passou: "Questo orario è già passato. Scegline un altro.",
  limite: "Questa dimostrazione ha raggiunto il limite di azioni.",
  enviando: "Invio in corso",
  guardado: "Niente segnale. Partirà quando torna la connessione.",
  aguardando: "In attesa di conferma",
  confirmado: "Confermato",
  remarcado: "Spostato",
  recusado: "Orario rifiutato",
  cancelado: "Annullato",
  recusadoTexto: "A quell'ora non possiamo riceverti. Scegline un'altra.",
  escolherOutro: "Scegli un altro orario",
  agendarOutro: "Prenota ancora",
  fechar: "Chiudi",
  voltarAoSite: "Torna al sito",
  encerradaTitulo: "Dimostrazione terminata",
  encerradaTexto: "Questa dimostrazione è finita. Chiedi un nuovo link per rivederla.",
  notificacao: "Ecco cosa arriva sul tuo telefono",
  notificacaoToque: "Tocca per aprire il pannello",
  painel: {
    chegou: "Appena arrivato",
    vazioNovos: "Quello che il cliente prenota sul sito appare qui subito.",
    proximos: "Prossimi orari",
    vazioProximos: "Nessuna prenotazione.",
    confirmar: "Conferma",
    remarcar: "Sposta",
    recusar: "Rifiuta",
    novoHorario: "Nuovo orario",
    cancelar: "Annulla",
    antes: "prima: {quando}",
    exemplo: "esempio",
    ativarSom: "Attiva il suono",
    somAtivo: "Suono attivo",
    conectado: "Telefono del cliente connesso",
    desconectado: "In attesa del telefono del cliente",
    reconectando: "Riconnessione",
    guardadas: "Le tue azioni restano salvate e partono quando torna il segnale.",
  },
};

const SIM_NL: MicrocopiaSimulacao = {
  demonstracao: "Demonstratie",
  clienteTeste: "Testklant",
  atendimento: "Afspraak",
  semWhatsapp: "Boek in 1 minuut",
  vocabulario: {
    horario: { titulo: "Kies je tijd", item: "Dienst", acao: "Boeken", feito: "Geboekt", novos: "nieuwe afspraken", novo: "nieuwe afspraak" },
    visita: { titulo: "Plan je bezichtiging", item: "Wat wil je zien", acao: "Bezichtiging plannen", feito: "Bezichtiging gepland", novos: "nieuwe bezichtigingen", novo: "nieuwe bezichtiging" },
    retirada: { titulo: "Plan je afhaalmoment", item: "Wat wordt het", acao: "Afhalen plannen", feito: "Afhalen gepland", novos: "nieuwe afhaalmomenten", novo: "nieuw afhaalmoment" },
    testdrive: { titulo: "Plan je proefrit", item: "Auto", acao: "Proefrit plannen", feito: "Proefrit gepland", novos: "nieuwe proefritten", novo: "nieuwe proefrit" },
    consulta: { titulo: "Plan je consult", item: "Onderwerp", acao: "Consult plannen", feito: "Consult gepland", novos: "nieuwe consulten", novo: "nieuw consult" },
  },
  profissional: "Bij wie",
  qualquerProfissional: "Wie er vrij is",
  dia: "Dag",
  hora: "Tijd",
  hoje: "Vandaag",
  amanha: "Morgen",
  emNomeDe: "Op naam van {nome}",
  semHorarios: "Geen vrije tijd op deze dag. Kies een andere.",
  preenchido: "Die tijd is net bezet. Kies een andere.",
  passou: "Die tijd is al voorbij. Kies een andere.",
  limite: "Deze demonstratie heeft de actielimiet bereikt.",
  enviando: "Versturen",
  guardado: "Geen bereik. Wordt verstuurd zodra de verbinding terug is.",
  aguardando: "Wacht op bevestiging",
  confirmado: "Bevestigd",
  remarcado: "Verplaatst",
  recusado: "Tijd geweigerd",
  cancelado: "Geannuleerd",
  recusadoTexto: "Op dat moment lukt het niet. Kies een andere tijd.",
  escolherOutro: "Andere tijd kiezen",
  agendarOutro: "Nog een boeken",
  fechar: "Sluiten",
  voltarAoSite: "Terug naar de site",
  encerradaTitulo: "Demonstratie beëindigd",
  encerradaTexto: "Deze demonstratie is voorbij. Vraag een nieuwe link om hem weer te zien.",
  notificacao: "Dit komt binnen op je telefoon",
  notificacaoToque: "Tik om het overzicht te openen",
  painel: {
    chegou: "Net binnen",
    vazioNovos: "Wat klanten op de site boeken, verschijnt hier meteen.",
    proximos: "Binnenkort",
    vazioProximos: "Nog niets geboekt.",
    confirmar: "Bevestigen",
    remarcar: "Verplaatsen",
    recusar: "Weigeren",
    novoHorario: "Nieuwe tijd",
    cancelar: "Annuleren",
    antes: "eerst: {quando}",
    exemplo: "voorbeeld",
    ativarSom: "Geluid aanzetten",
    somAtivo: "Geluid aan",
    conectado: "Telefoon van de klant verbonden",
    desconectado: "Wachten op de telefoon van de klant",
    reconectando: "Opnieuw verbinden",
    guardadas: "Je acties blijven bewaard en gaan door zodra er weer bereik is.",
  },
};

const SIMULACAO_POR_RAIZ: Record<RaizMicrocopia, MicrocopiaSimulacao> = {
  pt: SIM_PT,
  en: SIM_EN,
  es: SIM_ES,
  fr: SIM_FR,
  de: SIM_DE,
  it: SIM_IT,
  nl: SIM_NL,
};

/** Textos do modo Apresentação no idioma da demo — mesma regra de `microcopiaDemo`. */
export function microcopiaSimulacao(idioma: string | undefined): MicrocopiaSimulacao {
  const raiz = (idioma ?? IDIOMA_PADRAO).split("-")[0] as RaizMicrocopia;
  return SIMULACAO_POR_RAIZ[raiz] ?? SIM_PT;
}
