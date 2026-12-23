/**
 * OS TEXTOS DA PARTE 2 do modo Apresentação, por idioma. Ficam aqui, e não na
 * microcópia que o servidor manda pronta, porque o atendente fala de DENTRO
 * das regras puras: a mesma frase tem de sair igual no servidor (que responde
 * ao WhatsApp) e no navegador sem internet (um celular só).
 *
 * `{chave}` é preenchido por `preencher`. Nenhuma frase traz preço, prazo ou
 * promessa: o que é dado vem sempre da demo.
 */
export interface Falas {
  /** O aplicativo de mensagens. */
  app: {
    nome: string;
    online: string;
    digitando: string;
    gravando: string;
    voltar: string;
    escreva: string;
    enviar: string;
    emoji: string;
    anexar: string;
    camera: string;
    foto: string;
    audio: string;
    gravar: string;
    pararEnviar: string;
    descartar: string;
    localizacao: string;
    servico: string;
    verMapa: string;
    opcoes: string;
    responder: string;
    reagir: string;
    voce: string;
    enviando: string;
    enviado: string;
    entregue: string;
    lido: string;
    ontem: string;
    perfil: string;
    horario: string;
    endereco: string;
    servicos: string;
    site: string;
    verSite: string;
    automatico: string;
    pessoa: string;
    arquivoSumiu: string;
    arquivoFalhou: string;
    todosHorarios: string;
    tocar: string;
    pausar: string;
    fechar: string;
    irParaFim: string;
    /** O outro lado agiu no mesmo instante. */
    mudou: string;
  };
  /** O que só o lado do negócio vê. */
  equipe: {
    conversas: string;
    exemplo: string;
    vazio: string;
    abrir: string;
    novoCliente: string;
    agendado: string;
    sinalPago: string;
    precisa: string;
    resolvido: string;
    assumir: string;
    devolver: string;
    comVoce: string;
    automaticoAtivo: string;
    prontas: string;
    chamando: string;
    mandarServico: string;
    /** Quatro clientes de exemplo. */
    nomes: [string, string, string, string];
    /** O que cada um escreveu; quem responde é o atendente de verdade. */
    perguntas: [string, string, string, string];
  };
  /** O atendente automático. */
  auto: {
    saudacao: string;
    ajuda: string;
    bVerHorarios: string;
    bPrecos: string;
    bEndereco: string;
    bFuncionamento: string;
    bPessoa: string;
    bServicos: string;
    livres: string;
    livresItem: string;
    livresDia: string;
    semVagaDia: string;
    semVagaHora: string;
    fechadoDia: string;
    semNenhum: string;
    tomado: string;
    qualItem: string;
    agendado: string;
    preco: string;
    precos: string;
    semPreco: string;
    precoRestrito: string;
    onde: string;
    semEndereco: string;
    abertoAgora: string;
    fechadoAgora: string;
    fechadoVolta: string;
    horarios: string;
    diaAberto: string;
    diaFechado: string;
    fechado: string;
    servicos: string;
    naoEntendi: string;
    jaChamei: string;
    promessa: string;
    recebiArquivo: string;
    deNada: string;
    seuHorario: string;
    semAgendamento: string;
    remarcarPara: string;
    remarcado: string;
    cancelado: string;
    presenca: string;
    equipeConfirmou: string;
    equipeRemarcou: string;
    equipeRecusou: string;
    pedirNumero: string;
  };
  pag: {
    /** Visível em toda tela de pagamento, dentro do quadro principal. */
    aviso: string;
    titulo: string;
    tituloTotal: string;
    sinalDe: string;
    pagarSinal: string;
    pagarTudo: string;
    ofertaSinal: string;
    metodo: string;
    pix: string;
    cartao: string;
    cartaoDemo: string;
    titular: string;
    aponte: string;
    pagarAqui: string;
    pagarCartao: string;
    pagar: string;
    qr: string;
    aguardando: string;
    processando: string;
    aprovado: string;
    recusado: string;
    recusadoTexto: string;
    vencido: string;
    vencidoTexto: string;
    tentarDeNovo: string;
    aguardandoSinal: string;
    garantido: string;
    recebidoHoje: string;
    recebido: string;
    chegouPagamento: string;
    esperando: string;
    simularRecusa: string;
    sinalRecebido: string;
    totalRecebido: string;
    totalDoPedido: string;
    pagaPara: string;
    fechePagina: string;
    linkPagar: string;
  };
  tempo: {
    titulo: string;
    texto: string;
    avancar: string;
    umDiaAntes: string;
    poucoAntes: string;
    depois: string;
    semHorario: string;
    fim: string;
    agora: string;
    lembrete: string;
    bConfirmar: string;
    bRemarcar: string;
    bCancelar: string;
    obrigado: string;
    avalie: string;
    bAvaliar: string;
    soTela: string;
    vagaLivre: string;
    naEspera: string;
    oferecer: string;
    aceitou: string;
    /** Quem está na lista de espera de exemplo. */
    nomeEspera: string;
    vemConfirmado: string;
  };
  /** Painel no modo "WhatsApp de verdade". */
  zap: {
    titulo: string;
    esperando: string;
    abriu: string;
    naoChegou: string;
    semResposta: string;
    limite: string;
    prontas: string;
    copiar: string;
    copiado: string;
    assumirNota: string;
    codigo: string;
    mensagem: string;
  };
}
