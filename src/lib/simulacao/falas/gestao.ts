import { colunas } from "./colunas";

/** O painel como produto pronto: abas, ficha do cliente, caixa e ajustes. */
export const GESTAO = colunas({
  // As abas: curtas, cabem seis em 360 px.
  abaHoje: ["Hoje", "Today", "Hoy", "Jour", "Heute", "Oggi", "Nu"],
  abaAgenda: ["Agenda", "Calendar", "Agenda", "Agenda", "Kalender", "Agenda", "Agenda"],
  abaClientes: ["Clientes", "Clients", "Clientes", "Clients", "Kunden", "Clienti", "Klanten"],
  abaCaixa: ["Caixa", "Money", "Caja", "Caisse", "Kasse", "Cassa", "Kassa"],
  abaSite: ["Site", "Site", "Sitio", "Site", "Website", "Sito", "Site"],
  abaAjustes: ["Ajustes", "Settings", "Ajustes", "Réglages", "Optionen", "Opzioni", "Opties"],

  // Quem está marcando.
  nome: ["Seu nome completo", "Your full name", "Tu nombre completo", "Votre nom complet", "Ihr vollständiger Name", "Il tuo nome completo", "Uw volledige naam"],
  nomeDica: ["Nome e sobrenome", "First and last name", "Nombre y apellido", "Prénom et nom", "Vor- und Nachname", "Nome e cognome", "Voor- en achternaam"],
  nomeFalta: ["Escreva seu nome para continuar", "Enter your name to continue", "Escribe tu nombre para continuar", "Écrivez votre nom pour continuer", "Bitte Namen eingeben", "Scrivi il tuo nome per continuare", "Vul uw naam in om door te gaan"],
  qualNome: [
    "Em nome de quem fica? Pode mandar o nome completo.",
    "Whose name should I put it under? Full name, please.",
    "¿A nombre de quién queda? Puedes enviar el nombre completo.",
    "À quel nom ? Envoyez-moi le nom complet.",
    "Auf welchen Namen? Bitte Vor- und Nachnamen senden.",
    "A nome di chi? Puoi mandare il nome completo.",
    "Op welke naam mag het? Stuur gerust de volledige naam.",
  ],
  anotado: ["Anotado, {nome}.", "Got it, {nome}.", "Anotado, {nome}.", "C'est noté, {nome}.", "Notiert, {nome}.", "Segnato, {nome}.", "Genoteerd, {nome}."],

  // O que o atendente diz conforme quem confirma e o que se cobra.
  jaConfirmado: [
    "Pronto, está confirmado: {item}, {quando}.",
    "All set, it's confirmed: {item}, {quando}.",
    "Listo, está confirmado: {item}, {quando}.",
    "C'est confirmé : {item}, {quando}.",
    "Fertig, bestätigt: {item}, {quando}.",
    "Fatto, è confermato: {item}, {quando}.",
    "Klaar, het is bevestigd: {item}, {quando}.",
  ],
  separado: [
    "Separei para você: {item}, {quando}. Confirma sozinho assim que o pagamento entrar.",
    "I'm holding it for you: {item}, {quando}. It confirms by itself once the payment comes in.",
    "Lo reservé para ti: {item}, {quando}. Se confirma solo cuando entre el pago.",
    "Je vous le garde : {item}, {quando}. Il se confirme tout seul dès le paiement reçu.",
    "Für Sie vorgemerkt: {item}, {quando}. Der Termin bestätigt sich, sobald die Zahlung eingeht.",
    "L'ho tenuto per te: {item}, {quando}. Si conferma da solo appena arriva il pagamento.",
    "Ik houd het voor u vast: {item}, {quando}. Het wordt bevestigd zodra de betaling binnen is.",
  ],
  ofertaTotal: [
    "O valor é {valor}, e dá para pagar por aqui.",
    "The price is {valor}, and you can pay right here.",
    "El valor es {valor}, y puedes pagar por aquí.",
    "Le montant est de {valor}, à régler ici.",
    "Der Preis beträgt {valor}, Sie können hier bezahlen.",
    "Il prezzo è {valor}, puoi pagare qui.",
    "Het bedrag is {valor}, u kunt hier betalen.",
  ],
  esperaPagamento: ["Confirma quando pagar", "Confirms on payment", "Se confirma al pagar", "Confirmé au paiement", "Bestätigt bei Zahlung", "Si conferma al pagamento", "Bevestigd na betaling"],
  confirmouSozinho: ["Confirmado sozinho", "Confirmed by itself", "Confirmado solo", "Confirmé tout seul", "Automatisch bestätigt", "Confermato da solo", "Vanzelf bevestigd"],

  // Hoje.
  atendimentosHoje: ["atendimentos hoje", "appointments today", "citas hoy", "rendez-vous ce jour", "Termine heute", "appuntamenti oggi", "afspraken vandaag"],
  atendimentoHoje: ["atendimento hoje", "appointment today", "cita hoy", "rendez-vous ce jour", "Termin heute", "appuntamento oggi", "afspraak vandaag"],
  recebidoHoje: ["recebido hoje", "received today", "recibido hoy", "reçu ce jour", "heute eingegangen", "incassato oggi", "vandaag ontvangen"],
  proximo: ["Próximo atendimento", "Next appointment", "Próxima cita", "Prochain rendez-vous", "Nächster Termin", "Prossimo appuntamento", "Volgende afspraak"],
  emMinutos: ["em {n} min", "in {n} min", "en {n} min", "dans {n} min", "in {n} Min.", "tra {n} min", "over {n} min"],
  emHoras: ["em {n} h", "in {n} h", "en {n} h", "dans {n} h", "in {n} Std.", "tra {n} h", "over {n} uur"],
  precisa: ["Precisa de você", "Needs you", "Te necesita", "À traiter", "Braucht Sie", "Ha bisogno di te", "Wacht op u"],
  tudoEmDia: ["Nada esperando por você.", "Nothing waiting for you.", "Nada esperando por ti.", "Rien ne vous attend.", "Nichts wartet auf Sie.", "Niente che ti aspetta.", "Er wacht niets op u."],

  // Agenda.
  novoHorario: ["Novo horário", "New appointment", "Nueva cita", "Nouveau rendez-vous", "Neuer Termin", "Nuovo appuntamento", "Nieuwe afspraak"],
  paraQuem: ["Nome do cliente", "Client's name", "Nombre del cliente", "Nom du client", "Name des Kunden", "Nome del cliente", "Naam van de klant"],
  salvar: ["Salvar na agenda", "Save to calendar", "Guardar en la agenda", "Enregistrer", "Im Kalender speichern", "Salva in agenda", "Opslaan in agenda"],
  diaVazio: ["Nenhum horário marcado neste dia.", "Nothing booked on this day.", "Ninguna cita este día.", "Aucun rendez-vous ce jour-là.", "An diesem Tag ist nichts gebucht.", "Nessun appuntamento in questo giorno.", "Geen afspraken op deze dag."],
  livresNoDia: ["{n} horários livres", "{n} open slots", "{n} horarios libres", "{n} créneaux libres", "{n} freie Zeiten", "{n} orari liberi", "{n} vrije tijden"],
  livreNoDia: ["1 horário livre", "1 open slot", "1 horario libre", "1 créneau libre", "1 freie Zeit", "1 orario libero", "1 vrije tijd"],
  peloSite: ["Marcou pelo site", "Booked on the site", "Reservó en el sitio", "Réservé sur le site", "Über die Website gebucht", "Prenotato dal sito", "Via de site geboekt"],
  pelaConversa: ["Marcou por mensagem", "Booked by message", "Reservó por mensaje", "Réservé par message", "Per Nachricht gebucht", "Prenotato per messaggio", "Via bericht geboekt"],
  porVoce: ["Marcado por você", "Booked by you", "Reservado por ti", "Ajouté par vous", "Von Ihnen eingetragen", "Inserito da te", "Door u ingepland"],

  // De onde veio, no selo de cada horário.
  veioDoSite: ["pelo site", "on the site", "por el sitio", "par le site", "über die Website", "dal sito", "via de site"],
  veioDaConversa: ["pela conversa", "in the chat", "por la conversación", "par la discussion", "im Chat", "dalla chat", "via het gesprek"],
  veioDoDono: ["por você", "by you", "por ti", "par vous", "von Ihnen", "da te", "door u"],

  // Ficha.
  atendimento: ["Atendimento", "Appointment", "Cita", "Rendez-vous", "Termin", "Appuntamento", "Afspraak"],
  origem: ["Como chegou", "How it came in", "Cómo llegó", "Origine", "Herkunft", "Come è arrivato", "Hoe binnengekomen"],
  valor: ["Valor", "Price", "Valor", "Montant", "Preis", "Importo", "Bedrag"],
  jaPago: ["Pago pelo site", "Paid online", "Pagado en el sitio", "Payé en ligne", "Online bezahlt", "Pagato online", "Online betaald"],
  pagoNoLocal: ["Pago no local", "Paid on site", "Pagado en el local", "Payé sur place", "Vor Ort bezahlt", "Pagato sul posto", "Ter plaatse betaald"],
  falta: ["Falta receber", "Still due", "Falta cobrar", "Reste à payer", "Noch offen", "Da incassare", "Nog te ontvangen"],
  receber: ["Recebi {valor} no local", "I received {valor} on site", "Recibí {valor} en el local", "J'ai reçu {valor} sur place", "{valor} vor Ort erhalten", "Ho ricevuto {valor} sul posto", "{valor} ter plaatse ontvangen"],
  pagarNoLocal: ["Paga no local", "Pays on site", "Paga en el local", "Paie sur place", "Zahlt vor Ort", "Paga sul posto", "Betaalt ter plaatse"],
  sinalPago: ["Sinal pago", "Deposit paid", "Seña pagada", "Acompte payé", "Anzahlung bezahlt", "Acconto pagato", "Aanbetaling betaald"],
  tudoPago: ["Pago", "Paid", "Pagado", "Payé", "Bezahlt", "Pagato", "Betaald"],
  mandarMensagem: ["Abrir a conversa", "Open the chat", "Abrir la conversación", "Ouvrir la discussion", "Chat öffnen", "Apri la chat", "Gesprek openen"],
  local: ["No local", "On site", "En el local", "Sur place", "Vor Ort", "Sul posto", "Ter plaatse"],

  // Clientes.
  buscar: ["Buscar pelo nome", "Search by name", "Buscar por nombre", "Rechercher un nom", "Nach Namen suchen", "Cerca per nome", "Zoeken op naam"],
  nenhumAchado: ["Ninguém com esse nome.", "Nobody with that name.", "Nadie con ese nombre.", "Personne à ce nom.", "Niemand mit diesem Namen.", "Nessuno con questo nome.", "Niemand met die naam."],
  semClientes: [
    "Quem marcar, pedir ou pagar aparece aqui sozinho.",
    "Whoever books, orders or pays shows up here automatically.",
    "Quien reserve, pida o pague aparece aquí solo.",
    "Toute personne qui réserve, commande ou paie apparaît ici.",
    "Wer bucht, bestellt oder zahlt, erscheint hier von selbst.",
    "Chi prenota, ordina o paga compare qui da solo.",
    "Wie boekt, bestelt of betaalt, verschijnt hier vanzelf.",
  ],
  clienteNovo: ["novo", "new", "nuevo", "nouveau", "neu", "nuovo", "nieuw"],
  historico: ["Histórico", "History", "Historial", "Historique", "Verlauf", "Storico", "Geschiedenis"],
  jaGastou: ["Já pagou", "Paid so far", "Ya pagó", "Déjà payé", "Bisher bezahlt", "Già pagato", "Al betaald"],

  // Caixa.
  aReceber: ["A receber no local", "Due on site", "Por cobrar en el local", "À encaisser sur place", "Vor Ort zu kassieren", "Da incassare sul posto", "Ter plaatse te ontvangen"],
  movimento: ["Movimento", "Activity", "Movimientos", "Mouvements", "Bewegungen", "Movimenti", "Transacties"],
  semMovimento: ["Cada pagamento aparece aqui na hora.", "Every payment shows up here right away.", "Cada pago aparece aquí al instante.", "Chaque paiement s'affiche ici aussitôt.", "Jede Zahlung erscheint hier sofort.", "Ogni pagamento compare qui subito.", "Elke betaling verschijnt hier direct."],

  // Ajustes: título, e o que muda na prática.
  valeNaHora: [
    "O que você muda aqui vale na hora, inclusive no celular do cliente.",
    "What you change here takes effect right away, on the client's phone too.",
    "Lo que cambias aquí vale al instante, también en el celular del cliente.",
    "Ce que vous changez ici s'applique aussitôt, y compris chez le client.",
    "Änderungen gelten sofort, auch auf dem Handy des Kunden.",
    "Quello che cambi qui vale subito, anche sul telefono del cliente.",
    "Wat u hier wijzigt geldt direct, ook op de telefoon van de klant.",
  ],
  comoAgenda: ["Como o cliente agenda", "How clients book", "Cómo reserva el cliente", "Comment le client réserve", "Wie Kunden buchen", "Come prenota il cliente", "Hoe de klant boekt"],
  comoPede: ["Como o cliente pede", "How clients order", "Cómo pide el cliente", "Comment le client commande", "Wie Kunden bestellen", "Come ordina il cliente", "Hoe de klant bestelt"],
  comoFala: ["Como o cliente fala com vocês", "How clients reach you", "Cómo te contacta el cliente", "Comment le client vous contacte", "Wie Kunden Sie erreichen", "Come ti contatta il cliente", "Hoe de klant contact opneemt"],
  canalSite: ["Pelo site", "On the site", "Por el sitio", "Par le site", "Über die Website", "Dal sito", "Via de site"],
  canalSiteNota: ["Ele resolve tudo no site, e o botão do WhatsApp some.", "They do it all on the site, and the WhatsApp button goes away.", "Resuelve todo en el sitio y el botón de WhatsApp desaparece.", "Il fait tout sur le site, et le bouton WhatsApp disparaît.", "Alles läuft über die Website, der WhatsApp-Button verschwindet.", "Fa tutto sul sito e il pulsante WhatsApp sparisce.", "Alles gaat via de site en de WhatsApp-knop verdwijnt."],
  canalZap: ["Pelo WhatsApp", "On WhatsApp", "Por WhatsApp", "Par WhatsApp", "Über WhatsApp", "Su WhatsApp", "Via WhatsApp"],
  canalZapNota: ["Todo botão abre a conversa.", "Every button opens the chat.", "Todos los botones abren la conversación.", "Chaque bouton ouvre la discussion.", "Jeder Button öffnet den Chat.", "Ogni pulsante apre la chat.", "Elke knop opent het gesprek."],
  canalDois: ["Os dois", "Both", "Los dos", "Les deux", "Beides", "Tutti e due", "Allebei"],
  canalDoisNota: ["Ele escolhe: resolve no site ou chama no WhatsApp.", "They choose: do it on the site or message on WhatsApp.", "Elige: lo resuelve en el sitio o escribe por WhatsApp.", "Il choisit : sur le site ou par WhatsApp.", "Die Kunden wählen: Website oder WhatsApp.", "Sceglie lui: sul sito o su WhatsApp.", "De klant kiest: op de site of via WhatsApp."],
  quemConfirma: ["Quem confirma o horário", "Who confirms the booking", "Quién confirma la cita", "Qui confirme le rendez-vous", "Wer bestätigt den Termin", "Chi conferma l'appuntamento", "Wie bevestigt de afspraak"],
  donoConfirma: ["Eu confirmo", "I confirm", "Confirmo yo", "Je confirme", "Ich bestätige", "Confermo io", "Ik bevestig"],
  donoConfirmaNota: ["O pedido chega e espera o seu toque.", "The request arrives and waits for your tap.", "El pedido llega y espera tu toque.", "La demande arrive et attend votre accord.", "Die Anfrage wartet auf Ihr Tippen.", "La richiesta arriva e aspetta il tuo tocco.", "De aanvraag wacht op uw tik."],
  naHora: ["Confirma na hora", "Confirms instantly", "Se confirma al instante", "Confirmation immédiate", "Sofort bestätigt", "Conferma immediata", "Direct bevestigd"],
  naHoraNota: ["O cliente marca e já sai confirmado. Você só recebe o aviso.", "The client books and it's confirmed. You just get the notice.", "El cliente reserva y queda confirmado. Tú solo recibes el aviso.", "Le client réserve et c'est confirmé. Vous êtes simplement averti.", "Der Kunde bucht und ist bestätigt. Sie bekommen nur Bescheid.", "Il cliente prenota ed è confermato. Tu ricevi solo l'avviso.", "De klant boekt en het is bevestigd. U krijgt alleen bericht."],
  aoPagar: ["Confirma quando pagar", "Confirms on payment", "Se confirma al pagar", "Confirmé au paiement", "Bestätigt bei Zahlung", "Conferma al pagamento", "Bevestigd na betaling"],
  aoPagarNota: ["O horário fica separado e confirma sozinho quando o pagamento entra.", "The slot is held and confirms by itself when the payment comes in.", "El horario queda reservado y se confirma solo cuando entra el pago.", "Le créneau est gardé et se confirme dès que le paiement arrive.", "Der Termin ist vorgemerkt und bestätigt sich mit der Zahlung.", "L'orario resta riservato e si conferma quando arriva il pagamento.", "De plek wordt vastgehouden en bevestigd zodra er betaald is."],
  cobrarNoSite: ["Pagamento pelo site", "Online payment", "Pago por el sitio", "Paiement en ligne", "Online-Zahlung", "Pagamento online", "Online betalen"],
  naoCobrar: ["Não cobrar", "Don't charge", "No cobrar", "Ne pas facturer", "Nicht berechnen", "Non far pagare", "Niet vragen"],
  naoCobrarNota: ["O cliente paga no local.", "The client pays on site.", "El cliente paga en el local.", "Le client paie sur place.", "Der Kunde zahlt vor Ort.", "Il cliente paga sul posto.", "De klant betaalt ter plaatse."],
  soSinal: ["Só o sinal", "Deposit only", "Solo la seña", "Acompte seulement", "Nur Anzahlung", "Solo l'acconto", "Alleen aanbetaling"],
  soSinalNota: ["Paga {pct}% para garantir e o resto no local.", "Pays {pct}% to secure it and the rest on site.", "Paga {pct}% para asegurar y el resto en el local.", "Paie {pct} % pour garantir, le reste sur place.", "Zahlt {pct} % zur Sicherung, den Rest vor Ort.", "Paga il {pct}% per bloccare e il resto sul posto.", "Betaalt {pct}% vooraf en de rest ter plaatse."],
  valorInteiro: ["Valor inteiro", "Full price", "Valor total", "Montant total", "Voller Betrag", "Importo intero", "Volledig bedrag"],
  valorInteiroNota: ["Paga tudo antes de ir.", "Pays everything beforehand.", "Paga todo antes de ir.", "Paie tout avant de venir.", "Zahlt alles vorab.", "Paga tutto prima di venire.", "Betaalt alles vooraf."],
  clienteEscolhe: ["O cliente escolhe", "The client chooses", "El cliente elige", "Le client choisit", "Der Kunde wählt", "Sceglie il cliente", "De klant kiest"],
  clienteEscolheNota: ["Sinal ou valor inteiro, como ele preferir.", "Deposit or full price, as they prefer.", "Seña o valor total, como prefiera.", "Acompte ou total, comme il préfère.", "Anzahlung oder voller Betrag, wie er möchte.", "Acconto o importo intero, come preferisce.", "Aanbetaling of alles, wat hij wil."],
  tamanhoDoSinal: ["Tamanho do sinal", "Deposit size", "Monto de la seña", "Montant de l'acompte", "Höhe der Anzahlung", "Importo dell'acconto", "Hoogte aanbetaling"],
  formas: ["Formas de pagamento", "Payment methods", "Formas de pago", "Moyens de paiement", "Zahlungsarten", "Metodi di pagamento", "Betaalmethoden"],
  antecedencia: ["Antecedência mínima", "Minimum notice", "Anticipación mínima", "Délai minimum", "Mindestvorlauf", "Preavviso minimo", "Minimaal vooraf"],
  antecedenciaNota: ["Até quanto tempo antes o cliente pode marcar.", "How close to the time a client can still book.", "Hasta cuánto antes puede reservar el cliente.", "Jusqu'à quand le client peut réserver.", "Bis wann der Kunde buchen kann.", "Fino a quanto prima il cliente può prenotare.", "Tot hoe kort vooraf de klant kan boeken."],
  semAntecedencia: ["Na hora", "None", "Al momento", "Aucun", "Keiner", "Al momento", "Geen"],
  umDia: ["1 dia", "1 day", "1 día", "1 jour", "1 Tag", "1 giorno", "1 dag"],
  mais: ["Mais", "More", "Más", "Plus", "Mehr", "Altro", "Meer"],
  soAqui: ["Vale só nesta demonstração.", "Only counts in this demo.", "Vale solo en esta demostración.", "Valable seulement dans cette démonstration.", "Gilt nur in dieser Demonstration.", "Vale solo in questa dimostrazione.", "Geldt alleen in deze demonstratie."],
});

/**
 * Nomes completos para a agenda de exemplo não parecer vazia nem escrita por
 * robô. São inventados, e a tela diz "exemplo" ao lado de cada um.
 */
export const NOMES_DE_EXEMPLO = {
  pt: ["Marina Duarte Alves", "Rafael Nogueira", "Célia Aparecida Ramos", "Bruno Teixeira Lima", "Juliana Prates", "Anderson Vieira", "Patrícia Fontana", "Diego Marcondes", "Larissa Campos", "Paulo Henrique Sales", "Renata Bittencourt", "Thiago Moura"],
  en: ["Emma Whitfield", "Daniel Harper", "Olivia Bennett", "Marcus Reid", "Grace Holloway", "Ethan Brooks", "Chloe Sanders", "Ryan Mitchell", "Hannah Cole", "Jacob Turner", "Megan Foster", "Liam Parker"],
  es: ["Lucía Fernández", "Martín Rojas", "Camila Herrera", "Diego Salazar", "Valentina Ortiz", "Andrés Molina", "Sofía Paredes", "Javier Castro", "Carolina Vega", "Nicolás Bravo", "Paula Méndez", "Tomás Aguirre"],
  fr: ["Camille Laurent", "Hugo Moreau", "Léa Fontaine", "Julien Mercier", "Manon Girard", "Antoine Lefèvre", "Chloé Renaud", "Mathieu Blanc", "Élise Garnier", "Lucas Perrin", "Sarah Dumont", "Nicolas Roche"],
  de: ["Anna Hoffmann", "Lukas Weber", "Julia Schneider", "Felix Brandt", "Laura Keller", "Jonas Vogel", "Sophie Lang", "Tobias Krämer", "Miriam Busch", "Daniel Roth", "Katharina Weiß", "Simon Huber"],
  it: ["Giulia Ferrari", "Marco Rinaldi", "Chiara Conti", "Luca Moretti", "Elena Gallo", "Andrea Fontana", "Sara Barbieri", "Davide Marini", "Martina Costa", "Paolo Greco", "Francesca Villa", "Matteo Serra"],
  nl: ["Emma de Vries", "Daan Jansen", "Sanne Bakker", "Lars Visser", "Lotte Smit", "Bram Mulder", "Fleur de Boer", "Thijs Dekker", "Anouk Peters", "Ruben Kok", "Iris van Dijk", "Sem Hendriks"],
} as const;
