import { IDIOMA_PADRAO } from "@/lib/idioma";

import type { RaizMicrocopia } from "./microcopy";

/*
 * ── MODO APRESENTAÇÃO ────────────────────────────────────────────────────
 *
 * Os textos da folha do cliente e do painel do dono (src/lib/simulacao).
 * Arquivo SEPARADO de `microcopy.ts` por dois motivos: a camada só carrega
 * sob demanda, e assim o pacote da demo comum não leva estes textos (o
 * empacotador junta o arquivo inteiro, não o que se usa dele);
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
