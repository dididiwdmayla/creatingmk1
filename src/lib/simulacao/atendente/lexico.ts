import type { RaizFalas } from "../falas";

/**
 * AS PALAVRAS que o atendente reconhece, já normalizadas (sem acento). O
 * português é o trabalhado, com as frases de cliente em
 * `__tests__/frases.ts`; as outras línguas cobrem o básico, e os botões
 * funcionam em todas porque não passam por aqui.
 *
 * Uma entrada com espaço é uma sequência. Palavra curta só casa exata; de
 * cinco letras em diante, com um erro (ver `parecida`).
 */
export interface Lexico {
  /** "vcs" → "voces": o que se escreve no celular, antes de tudo. */
  abrevia: Record<string, string>;
  pessoa: string[];
  cancelar: string[];
  remarcar: string[];
  confirmar: string[];
  /** Resultado, prazo, garantia, saúde: o que nunca se responde sozinho. */
  promessa: string[];
  preco: string[];
  onde: string[];
  /** Sozinhas já perguntam o funcionamento. */
  funcionamento: string[];
  /** Só com um dia, uma hora ou "agora" junto ("atende sábado?"). */
  funcionamentoComDia: string[];
  agendar: string[];
  meuHorario: string[];
  servicos: string[];
  saudacao: string[];
  obrigado: string[];
  /** Assunto que a demo não cobre, mesmo com palavra conhecida por perto. */
  fora: string[];
  /** Palavras certas que, sem isto, passariam por erro de outra. */
  exatas: string[];
  hoje: string[];
  amanha: string[];
  depoisDeAmanha: string[];
  fimDeSemana: string[];
  semanaQueVem: string[];
  /** Domingo primeiro. */
  dias: [string[], string[], string[], string[], string[], string[], string[]];
  manha: string[];
  tarde: string[];
  noite: string[];
  meioDia: string[];
  /** Vem antes ou depois do número que é uma hora. */
  as: string[];
  horas: string[];
  /** Não contam como parte do nome de um serviço. */
  vazias: string[];
}

const PT: Lexico = {
  abrevia: {
    vc: "voce", vcs: "voces", ces: "voces", ce: "voce", cs: "voces", voceis: "voces", oces: "voces",
    q: "que", oq: "o que", oque: "o que", qto: "quanto", qnto: "quanto", qnt: "quanto", qt: "quanto", kto: "quanto",
    qtos: "quanto", qnts: "quanto", qnd: "quando", qdo: "quando", hj: "hoje", hje: "hoje", oje: "hoje",
    amanh: "amanha", amnh: "amanha", amn: "amanha", manha: "manha",
    hr: "hora", hrs: "horas", hs: "horas", hra: "hora", min: "minutos", hor: "horario", hrr: "horario",
    sab: "sabado", dom: "domingo", seg: "segunda", ter: "terca", qua: "quarta", qui: "quinta", sex: "sexta",
    obg: "obrigado", obgd: "obrigado", brigado: "obrigado", brigada: "obrigado", brigadao: "obrigado", vlw: "valeu", flw: "tchau",
    blz: "beleza", tbm: "tambem", tb: "tambem", pq: "porque", pra: "para", pro: "para", p: "para",
    ta: "esta", tao: "estao", tah: "esta", td: "tudo", eh: "e", n: "nao", nao: "nao", ñ: "nao", num: "nao",
    end: "endereco", ender: "endereco", loc: "localizacao", atend: "atendimento", msm: "mesmo", to: "estou",
    precin: "preco", precinho: "preco", orcam: "orcamento", dps: "depois", agr: "agora", agnd: "agendar",
  },
  pessoa: ["atendente", "humano", "falar com alguem", "falar com uma pessoa", "falar com voces", "pessoa de verdade", "gerente", "dono", "dona", "alguem ai", "alguem pode", "me liga", "me ligar", "reclamacao", "reclamar", "falar com o"],
  cancelar: ["cancelar", "cancela", "cancelamento", "desmarcar", "desmarca", "nao vou poder", "nao vou conseguir", "nao posso ir", "nao consigo ir", "nao vou mais", "desistir", "desisti"],
  remarcar: ["remarcar", "remarca", "reagendar", "reagenda", "mudar o horario", "mudar meu horario", "mudar horario", "trocar o horario", "trocar meu horario", "trocar horario", "mudar o dia", "trocar o dia", "passar para outro", "adiar", "outro dia", "outro horario"],
  confirmar: ["confirmo", "confirmado", "confirmar", "confirma", "sim", "vou sim", "estarei ai", "eu vou", "pode confirmar", "com certeza"],
  promessa: ["garante", "garantem", "garantia", "garantido", "resultado", "vou ganhar", "ganhar a causa", "ganhar o processo", "ganho a causa", "chance", "chances", "prazo", "quanto tempo", "demora", "demorar", "dura", "duracao", "funciona mesmo", "da certo", "vai ficar bom", "doi", "dor", "gravida", "gestante", "alergia", "alergica", "cura", "sara", "cicatriza", "contraindicacao", "risco", "desconto", "gratis", "de graca", "gratuita", "gratuito", "honorarios", "melhor da cidade"],
  preco: ["quanto", "preco", "precos", "valor", "valores", "custa", "custo", "custam", "tabela", "orcamento", "cobra", "cobram", "sai por"],
  onde: ["onde", "endereco", "localizacao", "como chego", "como chegar", "como faco para chegar", "qual a rua", "que rua", "qual rua", "mapa", "qual bairro", "que bairro", "ponto de referencia", "aonde"],
  funcionamento: ["abre", "abrem", "abrir", "abriu", "aberto", "aberta", "abertos", "abertas", "fecha", "fecham", "fechado", "fechada", "fechados", "funcionamento", "expediente", "funciona", "funcionam", "horario de atendimento", "horarios de atendimento", "horario de voces", "horario da loja", "horario do", "qual o horario", "qual horario de voces", "que horas voces", "que dias", "quais dias", "ate que horas", "ate que hora", "a partir de que horas"],
  funcionamentoComDia: ["atende", "atendem", "trabalha", "trabalham", "tem expediente", "ficam ate", "fica ate", "voces estao"],
  agendar: ["agendar", "agenda", "agendamento", "agendo", "marcar", "marca", "marco", "horario", "horarios", "vaga", "vagas", "reservar", "reserva", "encaixe", "encaixar", "encaixa", "disponivel", "disponibilidade", "disponiveis", "livre", "livres", "consegue me atender", "pode me atender", "me atender", "da para ir", "posso ir", "quero ir", "visita", "visitar", "consulta", "retirar", "retirada", "buscar", "queria fazer", "quero fazer", "gostaria de fazer"],
  meuHorario: ["meu horario", "que horas e o meu", "que horas ficou", "que dia ficou", "estou agendado", "estou marcado", "ja marquei", "minha consulta", "minha reserva", "minha visita"],
  servicos: ["servico", "servicos", "o que voces fazem", "o que fazem", "voces fazem", "voce faz", "fazem", "faz", "trabalham com", "cardapio", "menu", "catalogo", "opcoes", "o que tem", "o que voces tem", "lista"],
  saudacao: ["oi", "ola", "opa", "bom dia", "boa tarde", "boa noite", "e ai", "eai", "tudo bem", "tudo bom", "alo", "salve"],
  obrigado: ["obrigado", "obrigada", "valeu", "tchau", "ate mais", "ate logo", "ate la", "agradeco", "beleza", "ok", "certo", "show", "perfeito", "otimo", "fechou", "combinado", "legal", "massa"],
  fora: ["emprego", "trabalhar ai", "trabalhar com voces", "curriculo", "vaga de", "contratando", "fornecedor", "parceria", "anunciar", "wifi", "senha", "boleto", "nota fiscal"],
  exatas: ["quando", "quantos", "abril", "sorte", "forte", "fala", "fazer", "livro", "ficha", "maca", "valeu", "outra", "conta", "contato", "tarefa", "senta", "sento", "custou", "mapear", "marcas", "barra", "dentro", "donos"],
  hoje: ["hoje", "agora"],
  amanha: ["amanha"],
  depoisDeAmanha: ["depois de amanha", "depois amanha"],
  fimDeSemana: ["fim de semana", "final de semana", "fds"],
  semanaQueVem: ["semana que vem", "proxima semana", "outra semana"],
  dias: [["domingo"], ["segunda"], ["terca"], ["quarta"], ["quinta"], ["sexta"], ["sabado"]],
  manha: ["de manha", "da manha", "pela manha", "na parte da manha", "manha", "cedo"],
  tarde: ["a tarde", "de tarde", "da tarde", "pela tarde", "tarde", "depois do almoco"],
  noite: ["a noite", "de noite", "da noite", "noite", "noitinha"],
  meioDia: ["meio dia"],
  as: ["as", "a", "la pelas", "umas", "pelas", "para as", "das"],
  horas: ["horas", "hora", "da manha", "da tarde", "da noite", "em ponto", "e meia"],
  vazias: ["de", "da", "do", "das", "dos", "e", "com", "na", "no", "em", "a", "o", "para", "por", "um", "uma", "mais", "os", "as", "ao"],
};

const EN: Lexico = {
  abrevia: { u: "you", r: "are", ur: "your", tmrw: "tomorrow", tmr: "tomorrow", tomorow: "tomorrow", thx: "thanks", ty: "thanks", pls: "please", appt: "appointment", sat: "saturday", sun: "sunday", mon: "monday", tue: "tuesday", wed: "wednesday", thu: "thursday", fri: "friday" },
  pessoa: ["human", "real person", "speak to someone", "talk to someone", "speak to a person", "talk to a person", "manager", "owner", "call me", "complaint"],
  cancelar: ["cancel", "can t make it", "cannot make it", "won t make it"],
  remarcar: ["reschedule", "change my appointment", "change my booking", "change the time", "move my appointment", "another day", "another time", "postpone"],
  confirmar: ["yes", "confirm", "confirmed", "i ll be there", "sure"],
  promessa: ["guarantee", "guaranteed", "result", "results", "win my case", "chance", "chances", "how long", "last", "hurt", "pregnant", "allergy", "allergic", "cure", "risk", "discount", "free of charge"],
  preco: ["how much", "price", "prices", "cost", "costs", "pricing", "quote", "charge", "rates"],
  onde: ["where", "address", "location", "directions", "how do i get", "map", "which street"],
  funcionamento: ["open", "opening", "close", "closed", "closing", "hours", "what time do you"],
  funcionamentoComDia: ["working", "work on"],
  agendar: ["book", "booking", "appointment", "schedule", "available", "availability", "free time", "free slot", "slot", "slots", "any time", "reserve", "reservation", "spot", "visit", "viewing", "pickup", "pick up"],
  meuHorario: ["my appointment", "my booking", "when is my"],
  servicos: ["service", "services", "what do you do", "do you do", "do you offer", "menu", "what do you have", "options", "list"],
  saudacao: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"],
  obrigado: ["thanks", "thank you", "bye", "ok", "okay", "great", "perfect", "cheers"],
  fora: ["job", "hiring", "resume", "wifi", "invoice"],
  exatas: ["were", "there", "prince", "pride", "house", "both", "look", "cost", "lost", "past", "fast", "list"],
  hoje: ["today", "now", "tonight"],
  amanha: ["tomorrow"],
  depoisDeAmanha: ["day after tomorrow"],
  fimDeSemana: ["weekend"],
  semanaQueVem: ["next week"],
  dias: [["sunday"], ["monday"], ["tuesday"], ["wednesday"], ["thursday"], ["friday"], ["saturday"]],
  manha: ["morning", "am"],
  tarde: ["afternoon", "pm"],
  noite: ["evening", "night", "tonight"],
  meioDia: ["noon", "midday"],
  as: ["at", "around", "for"],
  horas: ["o clock", "am", "pm"],
  vazias: ["the", "a", "an", "and", "with", "of", "for", "in", "on", "to", "your", "my"],
};

const ES: Lexico = {
  abrevia: { q: "que", xq: "porque", cto: "cuanto", ud: "usted", uds: "ustedes", sab: "sabado", dom: "domingo", lun: "lunes", hrs: "horas", hr: "hora", grax: "gracias" },
  pessoa: ["humano", "persona", "hablar con alguien", "encargado", "dueno", "llamenme", "queja", "reclamo"],
  cancelar: ["cancelar", "anular", "no puedo ir", "no voy a poder", "no podre ir"],
  remarcar: ["cambiar la hora", "cambiar mi hora", "cambiar la cita", "cambiar mi cita", "reprogramar", "reagendar", "otro dia", "otra hora", "aplazar"],
  confirmar: ["si", "confirmo", "confirmar", "confirmado", "alli estare", "claro"],
  promessa: ["garantia", "garantizan", "garantiza", "resultado", "resultados", "ganar el caso", "cuanto tiempo", "cuanto dura", "cuanto tarda", "plazo", "duele", "embarazada", "alergia", "riesgo", "descuento", "gratis", "posibilidades"],
  preco: ["cuanto", "precio", "precios", "cuesta", "cuestan", "vale", "valen", "tarifa", "tarifas", "presupuesto", "cobran"],
  onde: ["donde", "direccion", "ubicacion", "como llego", "como llegar", "mapa", "que calle"],
  funcionamento: ["abren", "abre", "abierto", "abiertos", "cierran", "cierra", "cerrado", "horario de atencion", "que horario", "hasta que hora", "a que hora"],
  funcionamentoComDia: ["atienden", "trabajan"],
  agendar: ["reservar", "reserva", "cita", "turno", "agendar", "hora libre", "horas libres", "hay hora", "tienen hora", "disponible", "disponibilidad", "hueco", "libre", "horario", "visita", "visitar", "recoger", "consulta"],
  meuHorario: ["mi cita", "mi reserva", "mi hora", "mi turno"],
  servicos: ["servicio", "servicios", "que hacen", "hacen", "carta", "menu", "catalogo", "que tienen", "opciones"],
  saudacao: ["hola", "buenos dias", "buenas tardes", "buenas noches", "buenas", "que tal"],
  obrigado: ["gracias", "adios", "chao", "hasta luego", "vale", "ok", "perfecto", "genial"],
  fora: ["empleo", "curriculum", "wifi", "factura"],
  exatas: ["cuando", "cerca", "abril", "corta"],
  hoje: ["hoy", "ahora"],
  amanha: ["manana"],
  depoisDeAmanha: ["pasado manana"],
  fimDeSemana: ["fin de semana"],
  semanaQueVem: ["semana que viene", "proxima semana"],
  dias: [["domingo"], ["lunes"], ["martes"], ["miercoles"], ["jueves"], ["viernes"], ["sabado"]],
  manha: ["por la manana", "de la manana", "temprano"],
  tarde: ["por la tarde", "de la tarde", "tarde"],
  noite: ["por la noche", "de la noche", "noche"],
  meioDia: ["mediodia", "medio dia"],
  as: ["a las", "las", "a la", "sobre las"],
  horas: ["horas", "hora", "de la tarde", "de la manana", "de la noche", "en punto"],
  vazias: ["de", "la", "el", "los", "las", "y", "con", "en", "a", "para", "un", "una"],
};

const FR: Lexico = {
  abrevia: { bjr: "bonjour", bsr: "bonsoir", rdv: "rendez vous", dispo: "disponible", dispos: "disponible", auj: "aujourd hui", mrc: "merci", svp: "s il vous plait", cb: "combien" },
  pessoa: ["humain", "quelqu un", "une personne", "responsable", "patron", "rappelez moi", "reclamation"],
  cancelar: ["annuler", "annulation", "je ne peux pas venir", "je ne pourrai pas"],
  remarcar: ["deplacer", "reporter", "changer mon rendez vous", "changer l heure", "autre jour", "autre heure", "autre creneau"],
  confirmar: ["oui", "confirme", "confirmer", "je confirme", "je serai la"],
  promessa: ["garantie", "garantissez", "resultat", "resultats", "gagner mon proces", "combien de temps", "duree", "delai", "mal", "enceinte", "allergie", "risque", "remise", "gratuit", "reduction"],
  preco: ["combien", "prix", "tarif", "tarifs", "coute", "coutent", "cout", "devis"],
  onde: ["ou etes", "ou se trouve", "ou est", "ou c est", "adresse", "plan d acces", "comment venir", "quelle rue", "vous etes ou"],
  funcionamento: ["ouvert", "ouverts", "ouverte", "ouvrez", "ouvre", "ouverture", "ferme", "fermez", "fermeture", "horaire", "horaires", "jusqu a quelle heure"],
  funcionamentoComDia: ["travaillez"],
  agendar: ["reserver", "reservation", "rendez vous", "creneau", "creneaux", "disponible", "disponibilite", "libre", "place", "visite", "visiter", "retrait", "consultation"],
  meuHorario: ["mon rendez vous", "ma reservation"],
  servicos: ["prestation", "prestations", "service", "services", "que faites vous", "vous faites", "faites vous", "carte", "menu", "catalogue"],
  saudacao: ["bonjour", "bonsoir", "salut", "coucou"],
  obrigado: ["merci", "au revoir", "d accord", "ok", "parfait", "super", "a bientot"],
  fora: ["emploi", "cv", "wifi", "facture", "stage"],
  exatas: ["avril", "ferie", "placer"],
  hoje: ["aujourd hui", "maintenant", "ce soir"],
  amanha: ["demain"],
  depoisDeAmanha: ["apres demain"],
  fimDeSemana: ["week end", "weekend"],
  semanaQueVem: ["semaine prochaine"],
  dias: [["dimanche"], ["lundi"], ["mardi"], ["mercredi"], ["jeudi"], ["vendredi"], ["samedi"]],
  manha: ["matin", "matinee"],
  tarde: ["apres midi"],
  noite: ["soir", "soiree"],
  meioDia: ["midi"],
  as: ["a", "vers", "pour"],
  horas: ["heures", "heure", "du matin", "du soir"],
  vazias: ["de", "du", "des", "la", "le", "les", "et", "avec", "en", "a", "au", "un", "une", "l", "d"],
};

const DE: Lexico = {
  abrevia: { mo: "montag", di: "dienstag", mi: "mittwoch", fr: "freitag", sa: "samstag", so: "so", bzgl: "wegen", vllt: "vielleicht" },
  pessoa: ["mensch", "mit jemandem", "jemand vom team", "mitarbeiter", "chef", "chefin", "ruft mich an", "rufen sie mich an", "beschwerde"],
  cancelar: ["absagen", "stornieren", "storno", "kann nicht kommen", "schaffe es nicht"],
  remarcar: ["verschieben", "verlegen", "umbuchen", "anderer tag", "anderen tag", "andere zeit", "termin andern"],
  confirmar: ["ja", "bestatige", "bestatigen", "ich komme", "passt"],
  promessa: ["garantie", "garantieren", "ergebnis", "ergebnisse", "prozess gewinnen", "wie lange", "dauert", "haltbar", "schmerz", "tut weh", "schwanger", "allergie", "risiko", "rabatt", "kostenlos", "gratis"],
  preco: ["wie viel", "wieviel", "preis", "preise", "kostet", "kosten", "preisliste", "angebot"],
  onde: ["wo", "adresse", "standort", "anfahrt", "wie komme ich", "karte", "welche strasse"],
  funcionamento: ["offen", "geoffnet", "offnet", "offnungszeiten", "geschlossen", "schliesst", "auf habt", "bis wann", "bis wie viel uhr", "habt ihr auf"],
  funcionamentoComDia: ["arbeitet", "da seid"],
  agendar: ["termin", "termine", "buchen", "buchung", "reservieren", "reservierung", "frei", "freie", "platz", "verfugbar", "besichtigung", "besichtigen", "abholen", "abholung", "beratung"],
  meuHorario: ["mein termin", "meine buchung", "meinen termin"],
  servicos: ["leistung", "leistungen", "was macht ihr", "macht ihr", "bietet ihr", "speisekarte", "menu", "angebote"],
  saudacao: ["hallo", "hi", "guten tag", "guten morgen", "guten abend", "moin", "servus", "gruezi"],
  obrigado: ["danke", "vielen dank", "tschuss", "ok", "super", "perfekt", "alles klar"],
  fora: ["job", "stelle", "bewerbung", "wlan", "rechnung"],
  exatas: ["april", "preise", "weiter", "termine"],
  hoje: ["heute", "jetzt"],
  amanha: ["morgen"],
  depoisDeAmanha: ["ubermorgen"],
  fimDeSemana: ["wochenende"],
  semanaQueVem: ["nachste woche"],
  dias: [["sonntag"], ["montag"], ["dienstag"], ["mittwoch"], ["donnerstag"], ["freitag"], ["samstag", "sonnabend"]],
  manha: ["vormittag", "vormittags", "fruh"],
  tarde: ["nachmittag", "nachmittags"],
  noite: ["abend", "abends"],
  meioDia: ["mittag", "mittags"],
  as: ["um", "gegen", "ab"],
  horas: ["uhr"],
  vazias: ["der", "die", "das", "und", "mit", "ein", "eine", "fur", "in", "am", "im", "zum", "den", "von"],
};

const IT: Lexico = {
  abrevia: { qnt: "quanto", cmq: "comunque", nn: "non", grz: "grazie", sab: "sabato", dom: "domenica", lun: "lunedi", appunt: "appuntamento" },
  pessoa: ["umano", "persona vera", "parlare con qualcuno", "parlare con una persona", "titolare", "responsabile", "chiamatemi", "reclamo"],
  cancelar: ["annullare", "annulla", "disdire", "disdico", "non posso venire", "non riesco a venire"],
  remarcar: ["spostare", "cambiare orario", "cambiare l orario", "cambiare appuntamento", "rimandare", "altro giorno", "altro orario"],
  confirmar: ["si", "confermo", "confermare", "confermato", "ci saro", "certo"],
  promessa: ["garanzia", "garantite", "garantito", "risultato", "risultati", "vincere la causa", "quanto tempo", "quanto dura", "dura", "male", "incinta", "allergia", "rischio", "sconto", "gratis", "gratuito"],
  preco: ["quanto", "prezzo", "prezzi", "costa", "costano", "costo", "tariffa", "tariffe", "listino", "preventivo"],
  onde: ["dove", "indirizzo", "posizione", "come arrivo", "come arrivare", "mappa", "che via"],
  funcionamento: ["aperto", "aperti", "aperta", "aprite", "apre", "apertura", "chiudete", "chiuso", "chiusi", "chiude", "orari", "orario di apertura", "fino a che ora", "a che ora"],
  funcionamentoComDia: ["lavorate"],
  agendar: ["prenotare", "prenotazione", "prenoto", "appuntamento", "posto", "libero", "liberi", "disponibile", "disponibilita", "orario", "visita", "visitare", "ritiro", "ritirare", "consulenza"],
  meuHorario: ["mio appuntamento", "mia prenotazione"],
  servicos: ["servizio", "servizi", "cosa fate", "fate", "menu", "catalogo", "cosa avete", "opzioni"],
  saudacao: ["ciao", "salve", "buongiorno", "buonasera", "buon pomeriggio"],
  obrigado: ["grazie", "arrivederci", "ok", "va bene", "perfetto", "a presto"],
  fora: ["lavoro", "curriculum", "wifi", "fattura"],
  exatas: ["quando", "aprile", "costo", "posta"],
  hoje: ["oggi", "adesso", "ora"],
  amanha: ["domani"],
  depoisDeAmanha: ["dopodomani"],
  fimDeSemana: ["fine settimana", "weekend"],
  semanaQueVem: ["prossima settimana", "settimana prossima"],
  dias: [["domenica"], ["lunedi"], ["martedi"], ["mercoledi"], ["giovedi"], ["venerdi"], ["sabato"]],
  manha: ["mattina", "mattino", "di mattina"],
  tarde: ["pomeriggio"],
  noite: ["sera", "di sera"],
  meioDia: ["mezzogiorno"],
  as: ["alle", "verso le", "per le"],
  horas: ["ore", "di mattina", "di sera"],
  vazias: ["di", "del", "della", "e", "con", "in", "a", "al", "il", "la", "lo", "un", "una", "per", "le", "i"],
};

const NL: Lexico = {
  abrevia: { ma: "maandag", di: "dinsdag", wo: "woensdag", vr: "vrijdag", za: "zaterdag", zo: "zo", afspr: "afspraak", bedankt: "bedankt", thx: "bedankt" },
  pessoa: ["mens", "iemand spreken", "echt persoon", "medewerker", "eigenaar", "bel me", "klacht"],
  cancelar: ["annuleren", "afzeggen", "ik kan niet komen", "lukt niet"],
  remarcar: ["verzetten", "verplaatsen", "andere dag", "andere tijd", "wijzigen"],
  confirmar: ["ja", "bevestig", "bevestigen", "ik kom", "klopt"],
  promessa: ["garantie", "garanderen", "resultaat", "resultaten", "zaak winnen", "hoe lang", "duurt", "pijn", "zwanger", "allergie", "risico", "korting", "gratis"],
  preco: ["hoeveel", "prijs", "prijzen", "kost", "kosten", "tarief", "tarieven", "offerte"],
  onde: ["waar", "adres", "locatie", "route", "hoe kom ik", "kaart", "welke straat"],
  funcionamento: ["open", "geopend", "openingstijden", "gesloten", "dicht", "sluiten", "tot hoe laat", "hoe laat"],
  funcionamentoComDia: ["werken"],
  agendar: ["afspraak", "boeken", "boeking", "reserveren", "reservering", "plek", "vrij", "vrije", "beschikbaar", "bezichtiging", "bezichtigen", "ophalen", "afhalen", "consult"],
  meuHorario: ["mijn afspraak", "mijn boeking"],
  servicos: ["dienst", "diensten", "wat doen jullie", "doen jullie", "menukaart", "menu", "aanbod"],
  saudacao: ["hallo", "hoi", "goedemorgen", "goedemiddag", "goedenavond", "goedendag", "hey"],
  obrigado: ["bedankt", "dank je", "dankjewel", "doei", "ok", "oke", "prima", "top"],
  fora: ["vacature", "sollicitatie", "baan", "wifi", "factuur"],
  exatas: ["april", "waard", "plekken"],
  hoje: ["vandaag", "nu"],
  amanha: ["morgen"],
  depoisDeAmanha: ["overmorgen"],
  fimDeSemana: ["weekend"],
  semanaQueVem: ["volgende week"],
  dias: [["zondag"], ["maandag"], ["dinsdag"], ["woensdag"], ["donderdag"], ["vrijdag"], ["zaterdag"]],
  manha: ["ochtend", "s ochtends"],
  tarde: ["middag", "s middags"],
  noite: ["avond", "s avonds"],
  meioDia: ["twaalf uur"],
  as: ["om", "rond", "tegen"],
  horas: ["uur"],
  vazias: ["de", "het", "een", "en", "met", "van", "voor", "in", "op", "bij", "te"],
};

export const LEXICOS: Record<RaizFalas, Lexico> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, it: IT, nl: NL };
