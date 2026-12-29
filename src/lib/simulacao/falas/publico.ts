import { colunas } from "./colunas";

/**
 * A folha na PÁGINA PÚBLICA. Ali não há sistema por trás: nenhuma frase diz
 * que algo ficou marcado, e o último botão é o contato de verdade.
 *
 * As frases `m…` montam a mensagem que a própria pessoa manda.
 */
export const PUBLICO = colunas({
  confirmarZap: ["Confirmar pelo WhatsApp", "Confirm on WhatsApp", "Confirmar por WhatsApp", "Confirmer sur WhatsApp", "Per WhatsApp bestätigen", "Conferma su WhatsApp", "Bevestigen via WhatsApp"],
  ligar: ["Ligar para confirmar", "Call to confirm", "Llamar para confirmar", "Appeler pour confirmer", "Zum Bestätigen anrufen", "Chiama per confermare", "Bellen om te bevestigen"],
  notaZap: [
    "A mensagem já sai pronta. {negocio} responde por lá.",
    "The message is ready to send. {negocio} replies there.",
    "El mensaje ya sale listo. {negocio} responde por ahí.",
    "Le message est déjà prêt. {negocio} y répond.",
    "Die Nachricht ist fertig. {negocio} antwortet dort.",
    "Il messaggio è già pronto. {negocio} risponde lì.",
    "Het bericht staat klaar. {negocio} antwoordt daar.",
  ],
  notaLigar: ["Diga isto na ligação:", "Say this on the call:", "Di esto en la llamada:", "Dites ceci au téléphone :", "Sagen Sie das am Telefon:", "Al telefono puoi dire:", "Zeg dit aan de telefoon:"],
  periodo: ["Período", "Time of day", "Momento del día", "Moment de la journée", "Tageszeit", "Fascia oraria", "Dagdeel"],
  manha: ["Manhã", "Morning", "Mañana", "Matin", "Vormittag", "Mattina", "Ochtend"],
  tarde: ["Tarde", "Afternoon", "Tarde", "Après-midi", "Nachmittag", "Pomeriggio", "Middag"],
  noite: ["Noite", "Evening", "Noche", "Soir", "Abend", "Sera", "Avond"],
  semHoras: [
    "A hora certa você combina ao confirmar.",
    "You settle the exact time when you confirm.",
    "La hora exacta se acuerda al confirmar.",
    "L'heure exacte se fixe à la confirmation.",
    "Die genaue Uhrzeit klären Sie beim Bestätigen.",
    "L'ora esatta si decide alla conferma.",
    "De precieze tijd spreek je af bij het bevestigen.",
  ],
  endereco: [
    "O endereço você passa ao confirmar.",
    "You give the address when you confirm.",
    "La dirección la das al confirmar.",
    "Vous donnez l'adresse à la confirmation.",
    "Die Adresse nennen Sie beim Bestätigen.",
    "L'indirizzo lo dai alla conferma.",
    "Het adres geef je bij het bevestigen.",
  ],
  verHorarios: ["Escolher dia e hora", "Pick a day and time", "Elegir día y hora", "Choisir le jour et l'heure", "Tag und Uhrzeit wählen", "Scegli giorno e ora", "Dag en tijd kiezen"],
  proximos: ["Próximos horários", "Next times", "Próximos horarios", "Prochains créneaux", "Nächste Termine", "Prossimi orari", "Eerstvolgende tijden"],
  outroDia: ["Ver outros dias", "See other days", "Ver otros días", "Voir d'autres jours", "Weitere Tage", "Altri giorni", "Andere dagen"],

  mPode: ["Pode ser {quando}?", "Would it work {quando}?", "¿Puede ser {quando}?", "Est-ce possible {quando} ?", "Ginge es {quando}?", "Va bene {quando}?", "Kan het {quando}?"],
  mOi: ["Olá!", "Hi!", "¡Hola!", "Bonjour !", "Guten Tag!", "Buongiorno!", "Hallo!"],
  mNome: ["Meu nome é {nome}.", "My name is {nome}.", "Mi nombre es {nome}.", "Je m'appelle {nome}.", "Mein Name ist {nome}.", "Mi chiamo {nome}.", "Mijn naam is {nome}."],
  mCom: ["com {quem}", "with {quem}", "con {quem}", "avec {quem}", "bei {quem}", "con {quem}", "bij {quem}"],
  mNoDia: ["na {quando}", "on {quando}", "el {quando}", "le {quando}", "am {quando}", "{quando}", "op {quando}"],
  mManha: ["de manhã", "in the morning", "por la mañana", "le matin", "vormittags", "di mattina", "in de ochtend"],
  mTarde: ["à tarde", "in the afternoon", "por la tarde", "l'après-midi", "nachmittags", "di pomeriggio", "in de middag"],
  mNoite: ["à noite", "in the evening", "por la noche", "le soir", "abends", "di sera", "in de avond"],
  mHorario: ["Quero marcar {item}", "I'd like to book {item}", "Quiero reservar {item}", "Je voudrais réserver : {item}", "Ich möchte buchen: {item}", "Vorrei prenotare {item}", "Ik wil graag boeken: {item}"],
  mHorarioSem: ["Quero marcar um horário", "I'd like to book a time", "Quiero reservar una hora", "Je voudrais prendre rendez-vous", "Ich möchte einen Termin", "Vorrei prenotare un orario", "Ik wil graag een afspraak"],
  mVisita: ["Quero visitar {item}", "I'd like to view {item}", "Quiero visitar {item}", "Je voudrais visiter : {item}", "Ich möchte besichtigen: {item}", "Vorrei visitare {item}", "Ik wil graag bezichtigen: {item}"],
  mVisitaSem: ["Quero marcar uma visita", "I'd like to book a visit", "Quiero agendar una visita", "Je voudrais prévoir une visite", "Ich möchte einen Besuch vereinbaren", "Vorrei fissare una visita", "Ik wil graag een bezoek plannen"],
  mTestdrive: ["Quero fazer o test-drive: {item}", "I'd like to test-drive the {item}", "Quiero hacer la prueba de manejo: {item}", "Je voudrais essayer : {item}", "Ich möchte Probe fahren: {item}", "Vorrei provare: {item}", "Ik wil graag een proefrit: {item}"],
  mTestdriveSem: ["Quero marcar um test-drive", "I'd like to book a test drive", "Quiero agendar una prueba de manejo", "Je voudrais réserver un essai", "Ich möchte eine Probefahrt", "Vorrei prenotare una prova su strada", "Ik wil graag een proefrit"],
  mRetirada: ["Quero retirar {item}", "I'd like to pick up {item}", "Quiero recoger {item}", "Je voudrais retirer : {item}", "Ich möchte abholen: {item}", "Vorrei ritirare {item}", "Ik wil graag ophalen: {item}"],
  mRetiradaSem: ["Quero agendar uma retirada", "I'd like to schedule a pickup", "Quiero agendar una recogida", "Je voudrais prévoir un retrait", "Ich möchte eine Abholung vereinbaren", "Vorrei fissare un ritiro", "Ik wil graag een afhaalmoment"],
  mConsulta: ["Quero marcar uma consulta sobre {item}", "I'd like to book a consultation about {item}", "Quiero agendar una consulta sobre {item}", "Je voudrais une consultation : {item}", "Ich möchte eine Beratung: {item}", "Vorrei una consulenza: {item}", "Ik wil graag een consult: {item}"],
  mConsultaSem: ["Quero marcar uma consulta", "I'd like to book a consultation", "Quiero agendar una consulta", "Je voudrais une consultation", "Ich möchte einen Beratungstermin", "Vorrei fissare una consulenza", "Ik wil graag een consult"],
  mPedido: ["Quero fazer este pedido:", "I'd like to order:", "Quiero hacer este pedido:", "Je voudrais commander :", "Ich möchte bestellen:", "Vorrei ordinare:", "Ik wil graag bestellen:"],
  mTotal: ["Total: {valor}", "Total: {valor}", "Total: {valor}", "Total : {valor}", "Summe: {valor}", "Totale: {valor}", "Totaal: {valor}"],
  mAssunto: ["Preciso falar sobre: {assunto}.", "I need to talk about: {assunto}.", "Necesito hablar sobre: {assunto}.", "Je souhaite parler de : {assunto}.", "Es geht um: {assunto}.", "Vorrei parlare di: {assunto}.", "Het gaat over: {assunto}."],
  mFalar: ["Preciso falar com vocês.", "I need to talk to you.", "Necesito hablar con ustedes.", "Je souhaite vous parler.", "Ich möchte mit Ihnen sprechen.", "Vorrei parlare con voi.", "Ik wil jullie graag spreken."],
  mOnde: ["Onde estou: {lugar}.", "Where I am: {lugar}.", "Dónde estoy: {lugar}.", "Où je suis : {lugar}.", "Mein Ort: {lugar}.", "Dove mi trovo: {lugar}.", "Waar ik ben: {lugar}."],
  mPrazo: ["Para quando: {prazo}.", "How soon: {prazo}.", "Para cuándo: {prazo}.", "Pour quand : {prazo}.", "Wie eilig: {prazo}.", "Per quando: {prazo}.", "Hoe snel: {prazo}."],
  mOrcamento: ["Quero um orçamento: {servicos}.", "I'd like a quote: {servicos}.", "Quiero un presupuesto: {servicos}.", "Je voudrais un devis : {servicos}.", "Ich möchte einen Kostenvoranschlag: {servicos}.", "Vorrei un preventivo: {servicos}.", "Ik wil graag een offerte: {servicos}."],
  mProposta: ["Tenho interesse em {item}, anunciado por {preco}. Minha proposta: {valor}.", "I'm interested in {item}, listed at {preco}. My offer: {valor}.", "Me interesa {item}, anunciado en {preco}. Mi propuesta: {valor}.", "Mon choix : {item}, affiché à {preco}. Mon offre : {valor}.", "Ich interessiere mich für {item}, angeboten für {preco}. Mein Angebot: {valor}.", "Mi interessa {item}, in vendita a {preco}. La mia offerta: {valor}.", "Ik heb interesse in {item}, aangeboden voor {preco}. Mijn bod: {valor}."],
});
