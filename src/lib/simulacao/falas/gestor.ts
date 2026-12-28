import type { Marca, Oferta, TipoDeNovo } from "../ramos";
import { colunas, RAIZES, type RaizFalas } from "./colunas";

/** A área do dono (aba "Site"): o que ele faz, e o que o site do cliente passa a dizer. */
const TEXTOS = colunas({
  dica: [
    "Toque em uma foto, troque, e olhe o celular do cliente.",
    "Tap a photo, swap it, and watch the client's phone.",
    "Toca una foto, cámbiala y mira el celular del cliente.",
    "Touchez une photo, changez-la et regardez le téléphone du client.",
    "Foto antippen, tauschen und auf das Kundenhandy schauen.",
    "Tocca una foto, cambiala e guarda il telefono del cliente.",
    "Tik op een foto, vervang hem en kijk op de telefoon van de klant.",
  ],
  dicaSemFoto: [
    "Mude um nome ou um preço e olhe o celular do cliente.",
    "Change a name or a price and watch the client's phone.",
    "Cambia un nombre o un precio y mira el celular del cliente.",
    "Changez un nom ou un prix et regardez le téléphone du client.",
    "Namen oder Preis ändern und auf das Kundenhandy schauen.",
    "Cambia un nome o un prezzo e guarda il telefono del cliente.",
    "Wijzig een naam of prijs en kijk op de telefoon van de klant.",
  ],

  cara: ["A cara do seu site", "The look of your site", "La cara de tu sitio", "Le visage de votre site", "Das Gesicht Ihrer Website", "Il volto del tuo sito", "Het gezicht van je site"],
  caraDica: [
    "Três versões com o seu nome e as suas fotos. Toque em uma e o site muda na hora.",
    "Three versions with your name and your photos. Tap one and the site changes right away.",
    "Tres versiones con tu nombre y tus fotos. Toca una y el sitio cambia al instante.",
    "Trois versions avec votre nom et vos photos. Touchez-en une et le site change aussitôt.",
    "Drei Versionen mit Ihrem Namen und Ihren Fotos. Eine antippen, und die Website ändert sich sofort.",
    "Tre versioni con il tuo nome e le tue foto. Toccane una e il sito cambia subito.",
    "Drie versies met jouw naam en jouw foto's. Tik er een aan en de site verandert meteen.",
  ],
  versaoN: ["Versão {n}", "Version {n}", "Versión {n}", "Version {n}", "Version {n}", "Versione {n}", "Versie {n}"],
  noSite: ["No site agora", "On the site now", "En el sitio ahora", "Sur le site", "Jetzt online", "Sul sito ora", "Nu op de site"],
  usarVersao: ["Usar esta", "Use this one", "Usar esta", "Choisir", "Diese nehmen", "Usa questa", "Deze gebruiken"],

  fotos: ["Fotos", "Photos", "Fotos", "Photos", "Fotos", "Foto", "Foto's"],
  fotosTodas: ["Ver todas as fotos", "See all photos", "Ver todas las fotos", "Voir toutes les photos", "Alle Fotos anzeigen", "Vedi tutte le foto", "Alle foto's bekijken"],
  fotoN: ["Foto {n}", "Photo {n}", "Foto {n}", "Photo {n}", "Foto {n}", "Foto {n}", "Foto {n}"],
  trocarFoto: ["Trocar a foto", "Swap the photo", "Cambiar la foto", "Changer la photo", "Foto tauschen", "Cambia la foto", "Foto vervangen"],
  camera: ["Tirar foto", "Take a photo", "Tomar foto", "Prendre une photo", "Foto aufnehmen", "Scatta una foto", "Foto maken"],
  galeria: ["Escolher da galeria", "Choose from gallery", "Elegir de la galería", "Choisir dans la galerie", "Aus der Galerie wählen", "Scegli dalla galleria", "Kies uit de galerij"],
  outraFoto: ["Escolher outra", "Choose another", "Elegir otra", "En choisir une autre", "Andere wählen", "Scegline un'altra", "Kies een andere"],
  fotoOriginal: ["Voltar à foto original", "Back to the original photo", "Volver a la foto original", "Revenir à la photo d'origine", "Originalfoto zurückholen", "Torna alla foto originale", "Terug naar de originele foto"],
  enquadre: [
    "Arraste para enquadrar. O site mostra o que está no quadro.",
    "Drag to frame it. The site shows what is in the frame.",
    "Arrastra para encuadrar. El sitio muestra lo que está en el cuadro.",
    "Faites glisser pour cadrer. Le site montre ce qui est dans le cadre.",
    "Zum Ausrichten ziehen. Die Website zeigt, was im Rahmen ist.",
    "Trascina per inquadrare. Il sito mostra ciò che è nel riquadro.",
    "Sleep om te kadreren. De site toont wat in het kader staat.",
  ],
  aproximar: ["Aproximar", "Zoom", "Acercar", "Zoomer", "Vergrößern", "Ingrandisci", "Inzoomen"],
  usarFoto: ["Usar esta foto", "Use this photo", "Usar esta foto", "Utiliser cette photo", "Dieses Foto verwenden", "Usa questa foto", "Deze foto gebruiken"],
  abrindo: ["Abrindo a foto…", "Opening the photo…", "Abriendo la foto…", "Ouverture de la photo…", "Foto wird geöffnet …", "Apertura della foto…", "Foto wordt geopend…"],
  enviando: ["Enviando…", "Sending…", "Enviando…", "Envoi…", "Wird gesendet …", "Invio…", "Verzenden…"],
  naoFoi: ["Não foi. Tentar de novo", "Didn't go. Try again", "No se envió. Reintentar", "Échec. Réessayer", "Fehlgeschlagen. Nochmal", "Non inviata. Riprova", "Mislukt. Opnieuw"],
  esperandoSinal: [
    "Sem sinal. A foto vai sozinha quando voltar.",
    "No signal. The photo goes out on its own when it's back.",
    "Sin señal. La foto sale sola cuando vuelva.",
    "Pas de réseau. La photo partira toute seule au retour.",
    "Kein Empfang. Das Foto geht von selbst raus, sobald er zurück ist.",
    "Nessun segnale. La foto parte da sola quando torna.",
    "Geen bereik. De foto gaat vanzelf zodra het terug is.",
  ],
  heic: [
    "Esta foto está em HEIC, e este celular não abre. Tire uma pela câmera daqui ou escolha uma em JPG.",
    "This photo is HEIC, and this phone can't open it. Take one with the camera here or choose a JPG.",
    "Esta foto está en HEIC y este celular no la abre. Toma una con la cámara de aquí o elige una en JPG.",
    "Cette photo est en HEIC et ce téléphone ne l'ouvre pas. Prenez-en une ici ou choisissez un JPG.",
    "Dieses Foto ist im HEIC-Format, das dieses Handy nicht öffnet. Hier eins aufnehmen oder ein JPG wählen.",
    "Questa foto è in HEIC e questo telefono non la apre. Scattane una da qui o scegli un JPG.",
    "Deze foto is HEIC en deze telefoon opent dat niet. Maak er hier een of kies een JPG.",
  ],
  naoAbre: [
    "Não deu para abrir este arquivo. Escolha uma foto em JPG ou PNG.",
    "This file couldn't be opened. Choose a JPG or PNG photo.",
    "No se pudo abrir este archivo. Elige una foto en JPG o PNG.",
    "Impossible d'ouvrir ce fichier. Choisissez une photo JPG ou PNG.",
    "Diese Datei ließ sich nicht öffnen. Bitte ein JPG oder PNG wählen.",
    "Impossibile aprire questo file. Scegli una foto JPG o PNG.",
    "Dit bestand kon niet worden geopend. Kies een JPG of PNG.",
  ],

  fotosCheias: [
    "Já são 12 fotos suas no site. Volte uma à original para colocar outra.",
    "You already have 12 of your photos on the site. Restore one to add another.",
    "Ya hay 12 fotos tuyas en el sitio. Vuelve una a la original para poner otra.",
    "Il y a déjà 12 de vos photos sur le site. Rétablissez-en une pour en ajouter.",
    "Schon 12 eigene Fotos auf der Website. Eins zurücksetzen, um ein neues einzustellen.",
    "Ci sono già 12 tue foto sul sito. Ripristinane una per metterne un'altra.",
    "Er staan al 12 eigen foto's op de site. Zet er een terug om een nieuwe te plaatsen.",
  ],

  nomeDoItem: ["Nome", "Name", "Nombre", "Nom", "Name", "Nome", "Naam"],
  nomeDoPet: ["Nome do pet", "Pet's name", "Nombre de la mascota", "Nom de l'animal", "Name des Tieres", "Nome dell'animale", "Naam van het huisdier"],
  nomeDoCarro: ["Qual é o carro", "Which car", "Qué auto es", "Quelle voiture", "Welches Auto", "Quale auto", "Welke auto"],
  nomeDoImovel: ["Título do anúncio", "Listing title", "Título del anuncio", "Titre de l'annonce", "Titel der Anzeige", "Titolo dell'annuncio", "Titel van de advertentie"],
  tituloDoComunicado: ["Título", "Title", "Título", "Titre", "Titel", "Titolo", "Titel"],
  textoDoComunicado: ["O que o cliente precisa saber", "What the client needs to know", "Lo que el cliente necesita saber", "Ce que le client doit savoir", "Was der Kunde wissen muss", "Cosa deve sapere il cliente", "Wat de klant moet weten"],
  precoSeQuiser: ["Preço, se quiser mostrar", "Price, if you want to show it", "Precio, si quieres mostrarlo", "Prix, si vous voulez l'afficher", "Preis, falls gewünscht", "Prezzo, se vuoi mostrarlo", "Prijs, als je die wilt tonen"],
  porNoSite: ["Colocar no site", "Put it on the site", "Poner en el sitio", "Mettre sur le site", "Auf die Website stellen", "Metti sul sito", "Op de site zetten"],
  entrou: [
    "“{nome}” entrou em primeiro lugar no site.",
    "“{nome}” is now first on the site.",
    "“{nome}” entró en primer lugar en el sitio.",
    "« {nome} » est maintenant en premier sur le site.",
    "„{nome}“ steht jetzt an erster Stelle auf der Website.",
    "“{nome}” è ora al primo posto sul sito.",
    "“{nome}” staat nu bovenaan op de site.",
  ],
  tirarDoSite: ["Tirar do site", "Take off the site", "Quitar del sitio", "Retirer du site", "Von der Website nehmen", "Togli dal sito", "Van de site halen"],
  novo: ["Novo", "New", "Nuevo", "Nouveau", "Neu", "Nuovo", "Nieuw"],
  cheio: [
    "Já são 8 itens novos no site. Tire um para colocar outro.",
    "There are already 8 new items on the site. Take one off to add another.",
    "Ya hay 8 elementos nuevos en el sitio. Quita uno para poner otro.",
    "Il y a déjà 8 nouveautés sur le site. Retirez-en une pour en ajouter.",
    "Schon 8 neue Einträge auf der Website. Einen entfernen, um einen neuen einzustellen.",
    "Ci sono già 8 elementi nuovi sul sito. Togline uno per aggiungerne un altro.",
    "Er staan al 8 nieuwe items op de site. Haal er een weg om er een toe te voegen.",
  ],

  disponivel: ["Disponível", "Available", "Disponible", "Disponible", "Verfügbar", "Disponibile", "Beschikbaar"],
  desenhoDisponivel: ["Desenho disponível", "Design available", "Diseño disponible", "Dessin disponible", "Motiv verfügbar", "Disegno disponibile", "Ontwerp beschikbaar"],
  aVenda: ["À venda", "For sale", "En venta", "À vendre", "Zu verkaufen", "In vendita", "Te koop"],
  paraAlugar: ["Para alugar", "For rent", "En alquiler", "À louer", "Zu vermieten", "In affitto", "Te huur"],

  precoNovo: ["Preço novo", "New price", "Precio nuevo", "Nouveau prix", "Neuer Preis", "Prezzo nuovo", "Nieuwe prijs"],
  ofertaMenor: [
    "O preço novo precisa ser menor que {antes}.",
    "The new price has to be lower than {antes}.",
    "El precio nuevo debe ser menor que {antes}.",
    "Le nouveau prix doit être inférieur à {antes}.",
    "Der neue Preis muss unter {antes} liegen.",
    "Il prezzo nuovo deve essere inferiore a {antes}.",
    "De nieuwe prijs moet lager zijn dan {antes}.",
  ],
  voltarPreco: ["Voltar a {antes}", "Back to {antes}", "Volver a {antes}", "Revenir à {antes}", "Zurück zu {antes}", "Torna a {antes}", "Terug naar {antes}"],

  folga: ["Quem não atende hoje", "Who is off today", "Quién no atiende hoy", "Qui est absent aujourd'hui", "Wer heute frei hat", "Chi non lavora oggi", "Wie is er vandaag vrij"],
  folgaDe: ["{nome} não atende hoje", "{nome} is off today", "{nome} no atiende hoy", "{nome} est absent aujourd'hui", "{nome} hat heute frei", "{nome} oggi non lavora", "{nome} is vandaag vrij"],
  agendaDoMes: ["Agenda deste mês", "This month's bookings", "Agenda de este mes", "Agenda de ce mois-ci", "Termine in diesem Monat", "Agenda di questo mese", "Agenda van deze maand"],
  mesAberto: ["Aberta", "Open", "Abierta", "Ouvert", "Offen", "Aperta", "Open"],
  mesFechado: ["Fechada", "Closed", "Cerrada", "Fermé", "Geschlossen", "Chiusa", "Gesloten"],
  mesFaixa: [
    "Agenda deste mês fechada. Horários a partir de {dia}.",
    "Fully booked this month. Times from {dia}.",
    "Agenda de este mes cerrada. Horarios desde el {dia}.",
    "Agenda complet ce mois-ci. Créneaux dès le {dia}.",
    "Diesen Monat keine Termine mehr. Wieder ab {dia}.",
    "Agenda di questo mese chiusa. Orari dal {dia}.",
    "Deze maand vol. Afspraken vanaf {dia}.",
  ],
  espera: ["Tempo de espera", "Waiting time", "Tiempo de espera", "Temps d'attente", "Wartezeit", "Tempo di attesa", "Wachttijd"],
  esperaNao: ["Não mostrar", "Don't show", "No mostrar", "Ne pas afficher", "Nicht zeigen", "Non mostrare", "Niet tonen"],
  esperaFaixa: [
    "Pedidos saindo em cerca de {n} min",
    "Orders ready in about {n} min",
    "Pedidos listos en unos {n} min",
    "Commandes prêtes en {n} min environ",
    "Bestellungen fertig in etwa {n} Min.",
    "Ordini pronti in circa {n} min",
    "Bestellingen klaar in ongeveer {n} min",
  ],

  pronto: ["Ficou pronto", "It's ready", "Quedó listo", "C'est prêt", "Fertig", "È pronto", "Het is klaar"],
  prontoPet: [
    "Tire a foto do pet, e ela chega na conversa do cliente.",
    "Take the pet's photo, and it lands in the client's chat.",
    "Toma la foto de la mascota y llega al chat del cliente.",
    "Prenez l'animal en photo : elle arrive dans la discussion du client.",
    "Das Tier fotografieren: Das Foto kommt im Chat des Kunden an.",
    "Scatta la foto dell'animale: arriva nella chat del cliente.",
    "Maak een foto van het dier: hij komt in de chat van de klant.",
  ],
  prontoCarro: [
    "Tire a foto do carro, e ela chega na conversa do cliente.",
    "Take the car's photo, and it lands in the client's chat.",
    "Toma la foto del auto y llega al chat del cliente.",
    "Prenez la voiture en photo : elle arrive dans la discussion du client.",
    "Das Auto fotografieren: Das Foto kommt im Chat des Kunden an.",
    "Scatta la foto dell'auto: arriva nella chat del cliente.",
    "Maak een foto van de auto: hij komt in de chat van de klant.",
  ],
  recadoPet: ["Prontinho! Já pode vir buscar.", "All done! You can come pick up.", "¡Listo! Ya puedes pasar a buscar.", "C'est prêt ! Vous pouvez venir le chercher.", "Fertig! Abholung ist jetzt möglich.", "Pronto! Puoi passare a prenderlo.", "Klaar! Je kunt komen ophalen."],
  recadoCarro: ["Seu carro ficou pronto. Já pode vir buscar.", "Your car is ready. You can come pick it up.", "Tu auto está listo. Ya puedes pasar a buscarlo.", "Votre voiture est prête. Vous pouvez venir la chercher.", "Ihr Auto ist fertig. Es kann abgeholt werden.", "La tua auto è pronta. Puoi passare a ritirarla.", "Je auto is klaar. Je kunt hem ophalen."],
  prontoFoi: ["A foto chegou na conversa do cliente.", "The photo landed in the client's chat.", "La foto llegó al chat del cliente.", "La photo est arrivée dans la discussion du client.", "Das Foto ist im Chat des Kunden angekommen.", "La foto è arrivata nella chat del cliente.", "De foto staat in de chat van de klant."],
  antesDepois: ["Antes e depois", "Before and after", "Antes y después", "Avant et après", "Vorher und nachher", "Prima e dopo", "Voor en na"],
  umaFoto: ["Uma foto", "One photo", "Una foto", "Une photo", "Ein Foto", "Una foto", "Eén foto"],
  antes: ["Antes", "Before", "Antes", "Avant", "Vorher", "Prima", "Voor"],
  depois: ["Depois", "After", "Después", "Après", "Nachher", "Dopo", "Na"],

  prazo: ["Aviso de prazo", "Deadline notice", "Aviso de plazo", "Rappel d'échéance", "Fristhinweis", "Avviso di scadenza", "Deadline-melding"],
  prazoAssunto: ["Assunto", "Subject", "Asunto", "Sujet", "Thema", "Argomento", "Onderwerp"],
  prazoData: ["Prazo", "Deadline", "Plazo", "Échéance", "Frist", "Scadenza", "Deadline"],
  prazoTexto: ["{assunto}: prazo até {data}", "{assunto}: due by {data}", "{assunto}: plazo hasta el {data}", "{assunto} : échéance le {data}", "{assunto}: Frist bis {data}", "{assunto}: scadenza il {data}", "{assunto}: deadline {data}"],
  horario: ["Horário de atendimento hoje", "Today's hours", "Horario de atención hoy", "Horaires d'aujourd'hui", "Heutige Zeiten", "Orario di oggi", "Openingstijden vandaag"],
  das: ["Das", "From", "Desde", "De", "Von", "Dalle", "Van"],
  ate: ["Até", "To", "Hasta", "À", "Bis", "Alle", "Tot"],
  horarioMudar: ["Mudar o horário de hoje", "Change today's hours", "Cambiar el horario de hoy", "Changer les horaires du jour", "Heutige Zeiten ändern", "Cambia l'orario di oggi", "Tijden van vandaag wijzigen"],
  horarioNormal: ["Voltar ao horário de sempre", "Back to the usual hours", "Volver al horario de siempre", "Revenir aux horaires habituels", "Zurück zu den üblichen Zeiten", "Torna all'orario solito", "Terug naar de gewone tijden"],
  horarioFaixa: ["Hoje atendemos das {de} às {ate}", "Open today from {de} to {ate}", "Hoy atendemos de {de} a {ate}", "Aujourd'hui, ouvert de {de} à {ate}", "Heute geöffnet von {de} bis {ate}", "Oggi siamo aperti dalle {de} alle {ate}", "Vandaag open van {de} tot {ate}"],

  mudou: ["O que você mudou", "What you changed", "Lo que cambiaste", "Ce que vous avez changé", "Ihre Änderungen", "Cosa hai cambiato", "Wat je hebt gewijzigd"],
  voltar: ["Voltar", "Undo", "Volver", "Annuler", "Zurück", "Annulla", "Terug"],
  mudouFoto: ["Foto: {nome}", "Photo: {nome}", "Foto: {nome}", "Photo : {nome}", "Foto: {nome}", "Foto: {nome}", "Foto: {nome}"],
  mudouNome: ["{antes} agora é {agora}", "{antes} is now {agora}", "{antes} ahora es {agora}", "{antes} devient {agora}", "{antes} heißt jetzt {agora}", "{antes} ora è {agora}", "{antes} is nu {agora}"],
  mudouPreco: ["{nome}: de {antes} para {agora}", "{nome}: from {antes} to {agora}", "{nome}: de {antes} a {agora}", "{nome} : de {antes} à {agora}", "{nome}: von {antes} auf {agora}", "{nome}: da {antes} a {agora}", "{nome}: van {antes} naar {agora}"],
  mudouAviso: ["Aviso: {texto}", "Notice: {texto}", "Aviso: {texto}", "Annonce : {texto}", "Hinweis: {texto}", "Avviso: {texto}", "Melding: {texto}"],

  // O resumo final.
  resumoTrocou: ["Você trocou {lista}, direto do celular.", "You changed {lista}, right from your phone.", "Cambiaste {lista}, directo desde el celular.", "Vous avez changé {lista}, directement depuis le téléphone.", "Sie haben {lista} geändert, direkt am Handy.", "Hai cambiato {lista}, direttamente dal telefono.", "Je hebt {lista} gewijzigd, zo vanaf je telefoon."],
  resumoColocou: ["Você colocou {lista} no site, direto do celular.", "You added {lista} to the site, right from your phone.", "Pusiste {lista} en el sitio, directo desde el celular.", "Vous avez ajouté {lista} au site, directement depuis le téléphone.", "Sie haben {lista} auf die Website gestellt, direkt am Handy.", "Hai aggiunto {lista} al sito, direttamente dal telefono.", "Je hebt {lista} op de site gezet, zo vanaf je telefoon."],
  resumoOsDois: ["Você trocou {lista} e colocou {novos} no site, direto do celular.", "You changed {lista} and added {novos} to the site, right from your phone.", "Cambiaste {lista} y pusiste {novos} en el sitio, directo desde el celular.", "Vous avez changé {lista} et ajouté {novos} au site, directement depuis le téléphone.", "Sie haben {lista} geändert und {novos} auf die Website gestellt, direkt am Handy.", "Hai cambiato {lista} e aggiunto {novos} al sito, direttamente dal telefono.", "Je hebt {lista} gewijzigd en {novos} op de site gezet, zo vanaf je telefoon."],
  umaFotoTrocada: ["1 foto", "1 photo", "1 foto", "1 photo", "1 Foto", "1 foto", "1 foto"],
  variasFotos: ["{n} fotos", "{n} photos", "{n} fotos", "{n} photos", "{n} Fotos", "{n} foto", "{n} foto's"],
  umPreco: ["1 preço", "1 price", "1 precio", "1 prix", "1 Preis", "1 prezzo", "1 prijs"],
  variosPrecos: ["{n} preços", "{n} prices", "{n} precios", "{n} prix", "{n} Preise", "{n} prezzi", "{n} prijzen"],
  umNome: ["1 nome", "1 name", "1 nombre", "1 nom", "1 Namen", "1 nome", "1 naam"],
  variosNomes: ["{n} nomes", "{n} names", "{n} nombres", "{n} noms", "{n} Namen", "{n} nomi", "{n} namen"],
  umNovo: ["1 item novo", "1 new item", "1 elemento nuevo", "1 nouveauté", "1 neuen Eintrag", "1 elemento nuovo", "1 nieuw item"],
  variosNovos: ["{n} itens novos", "{n} new items", "{n} elementos nuevos", "{n} nouveautés", "{n} neue Einträge", "{n} elementi nuovi", "{n} nieuwe items"],
});

/** O botão grande, por ramo. */
const NOVOS: Record<RaizFalas, Record<TipoDeNovo, string>> = colunas({
  corte: ["Novo corte", "New cut", "Nuevo corte", "Nouvelle coupe", "Neuer Schnitt", "Nuovo taglio", "Nieuwe coupe"],
  trabalho: ["Novo trabalho", "New work", "Nuevo trabajo", "Nouvelle réalisation", "Neue Arbeit", "Nuovo lavoro", "Nieuw werk"],
  item: ["Novo item", "New item", "Nuevo producto", "Nouveau produit", "Neues Gericht", "Nuovo prodotto", "Nieuw item"],
  foto: ["Nova foto", "New photo", "Nueva foto", "Nouvelle photo", "Neues Foto", "Nuova foto", "Nieuwe foto"],
  carro: ["Novo carro", "New car", "Nuevo auto", "Nouvelle voiture", "Neues Auto", "Nuova auto", "Nieuwe auto"],
  estoque: ["Novo no estoque", "New in stock", "Nuevo en stock", "Nouveau en stock", "Neu im Bestand", "Nuovo in stock", "Nieuw op voorraad"],
  imovel: ["Novo imóvel", "New property", "Nuevo inmueble", "Nouveau bien", "Neue Immobilie", "Nuovo immobile", "Nieuwe woning"],
  comunicado: ["Novo comunicado", "New announcement", "Nuevo comunicado", "Nouvelle annonce", "Neue Mitteilung", "Nuova comunicazione", "Nieuwe mededeling"],
});

/** O que o site diz do item que não se escolhe. */
const MARCAS: Record<RaizFalas, Record<Marca, string>> = colunas({
  vendido: ["Vendido", "Sold", "Vendido", "Vendu", "Verkauft", "Venduto", "Verkocht"],
  alugado: ["Alugado", "Rented", "Alquilado", "Loué", "Vermietet", "Affittato", "Verhuurd"],
  indisponivel: ["Indisponível hoje", "Unavailable today", "No disponible hoy", "Indisponible aujourd'hui", "Heute nicht verfügbar", "Non disponibile oggi", "Vandaag niet beschikbaar"],
  acabou: ["Acabou hoje", "Sold out today", "Se agotó hoy", "Épuisé aujourd'hui", "Heute ausverkauft", "Finito per oggi", "Vandaag op"],
});

const MARCAR: Record<RaizFalas, Record<Marca, string>> = colunas({
  vendido: ["Marcar como vendido", "Mark as sold", "Marcar como vendido", "Marquer comme vendu", "Als verkauft markieren", "Segna come venduto", "Markeren als verkocht"],
  alugado: ["Marcar como alugado", "Mark as rented", "Marcar como alquilado", "Marquer comme loué", "Als vermietet markieren", "Segna come affittato", "Markeren als verhuurd"],
  indisponivel: ["Indisponível hoje", "Unavailable today", "No disponible hoy", "Indisponible aujourd'hui", "Heute nicht verfügbar", "Non disponibile oggi", "Vandaag niet beschikbaar"],
  acabou: ["Acabou hoje", "Sold out today", "Se agotó hoy", "Épuisé aujourd'hui", "Heute ausverkauft", "Finito per oggi", "Vandaag op"],
});

const DESMARCAR: Record<RaizFalas, Record<Marca, string>> = colunas({
  vendido: ["Voltar a anunciar", "List again", "Volver a anunciar", "Remettre en vente", "Wieder anbieten", "Rimetti in vendita", "Weer aanbieden"],
  alugado: ["Voltar a anunciar", "List again", "Volver a anunciar", "Remettre en ligne", "Wieder anbieten", "Rimetti online", "Weer aanbieden"],
  indisponivel: ["Disponível de novo", "Available again", "Disponible de nuevo", "De nouveau disponible", "Wieder verfügbar", "Di nuovo disponibile", "Weer beschikbaar"],
  acabou: ["Tem de novo", "Back in stock", "Hay de nuevo", "De nouveau disponible", "Wieder da", "Di nuovo disponibile", "Weer op voorraad"],
});

const OFERTAS: Record<RaizFalas, Record<Oferta, string>> = colunas({
  promocao: ["Promoção do dia", "Deal of the day", "Promoción del día", "Promo du jour", "Angebot des Tages", "Offerta del giorno", "Aanbieding van de dag"],
  condicao: ["Condição da semana", "This week's offer", "Oferta de la semana", "Offre de la semaine", "Angebot der Woche", "Offerta della settimana", "Aanbieding van de week"],
  baixou: ["Baixou o preço", "Price drop", "Bajó el precio", "Prix en baisse", "Preis gesenkt", "Prezzo ribassato", "Prijs verlaagd"],
});

/** Avisos prontos: três por ramo, escolhidos em ../ramos.ts. */
const AVISOS = colunas({
  fecha16: ["Hoje fechamos às 16h", "We close at 4 pm today", "Hoy cerramos a las 16 h", "Aujourd'hui, fermeture à 16 h", "Heute schließen wir um 16 Uhr", "Oggi chiudiamo alle 16", "Vandaag sluiten we om 16 uur"],
  feriado: ["Abrimos no feriado", "Open on the holiday", "Abrimos el feriado", "Ouvert le jour férié", "Am Feiertag geöffnet", "Aperti nel giorno festivo", "Open op de feestdag"],
  abriuHoje: ["Abriu horário para hoje", "A slot opened up today", "Se liberó un horario hoy", "Un créneau s'est libéré aujourd'hui", "Heute ist ein Termin frei geworden", "Si è liberato un posto oggi", "Er is vandaag een plek vrij"],
  semHora: ["Hoje atendemos sem hora marcada", "Walk-ins welcome today", "Hoy atendemos sin cita", "Aujourd'hui, sans rendez-vous", "Heute auch ohne Termin", "Oggi anche senza appuntamento", "Vandaag ook zonder afspraak"],
  abriuSemana: ["Abriu horário nesta semana", "A slot opened up this week", "Se liberó un horario esta semana", "Un créneau s'est libéré cette semaine", "Diese Woche ist ein Termin frei geworden", "Si è liberato un posto questa settimana", "Er is deze week een plek vrij"],
  desenhoPronto: ["Tem desenho pronto para tatuar", "Flash designs ready to go", "Hay diseños listos para tatuar", "Des flashs prêts à tatouer", "Fertige Motive zum Tätowieren", "Disegni pronti da tatuare", "Ontwerpen klaar om te zetten"],
  lancheNovo: ["Tem novidade no cardápio", "Something new on the menu", "Hay novedad en el menú", "Du nouveau à la carte", "Neu auf der Karte", "Novità nel menù", "Nieuw op de kaart"],
  meiaNoite: ["Hoje entregamos até meia-noite", "Delivering until midnight today", "Hoy entregamos hasta la medianoche", "Livraison jusqu'à minuit aujourd'hui", "Heute liefern wir bis Mitternacht", "Oggi consegniamo fino a mezzanotte", "Vandaag bezorgen we tot middernacht"],
  cozinha23: ["A cozinha fecha às 23h", "The kitchen closes at 11 pm", "La cocina cierra a las 23 h", "La cuisine ferme à 23 h", "Die Küche schließt um 23 Uhr", "La cucina chiude alle 23", "De keuken sluit om 23 uur"],
  banhoTarde: ["Hoje tem vaga para banho à tarde", "Bath slots open this afternoon", "Hoy hay turno para baño por la tarde", "Il reste des bains cet après-midi", "Heute Nachmittag Badetermine frei", "Oggi pomeriggio c'è posto per il bagno", "Vanmiddag nog plek voor een wasbeurt"],
  levaTraz: ["Hoje buscamos e levamos o seu pet", "Pet pick-up and drop-off today", "Hoy buscamos y llevamos a tu mascota", "Aujourd'hui, on vient chercher votre animal", "Heute holen und bringen wir Ihr Tier", "Oggi ritiriamo e riportiamo il tuo animale", "Vandaag halen en brengen we je huisdier"],
  fimDeSemana: ["Últimos horários para o fim de semana", "Last slots for the weekend", "Últimos horarios para el fin de semana", "Derniers créneaux pour le week-end", "Letzte Termine fürs Wochenende", "Ultimi posti per il fine settimana", "Laatste plekken voor het weekend"],
  vagaLavagem: ["Hoje tem vaga para lavagem", "Wash slots open today", "Hoy hay turno para lavado", "Il reste des lavages aujourd'hui", "Heute Waschtermine frei", "Oggi c'è posto per il lavaggio", "Vandaag plek voor een wasbeurt"],
  chuva: ["Choveu? Remarcamos o seu horário", "Rain? We'll reschedule you", "¿Lluvia? Reprogramamos tu turno", "Il pleut ? On décale votre rendez-vous", "Regen? Wir verschieben Ihren Termin", "Piove? Spostiamo il tuo appuntamento", "Regen? We verzetten je afspraak"],
  chegouCarro: ["Chegou carro novo no pátio", "New arrivals on the lot", "Llegaron autos nuevos", "De nouvelles voitures sont arrivées", "Neue Autos eingetroffen", "Sono arrivate nuove auto", "Nieuwe auto's binnen"],
  testDrive: ["Test-drive com hora marcada", "Test drives by appointment", "Prueba de manejo con cita", "Essai sur rendez-vous", "Probefahrt nach Termin", "Prova su strada su appuntamento", "Proefrit op afspraak"],
  ate19: ["Hoje atendemos até as 19h", "Open until 7 pm today", "Hoy atendemos hasta las 19 h", "Ouvert jusqu'à 19 h aujourd'hui", "Heute bis 19 Uhr geöffnet", "Oggi aperti fino alle 19", "Vandaag open tot 19 uur"],
  entrouImovel: ["Entrou imóvel novo nesta semana", "New listings this week", "Nuevos inmuebles esta semana", "Nouveaux biens cette semaine", "Neue Immobilien diese Woche", "Nuovi immobili questa settimana", "Nieuwe woningen deze week"],
  plantao: ["Plantão neste sábado", "Open this Saturday", "Guardia este sábado", "Permanence ce samedi", "Diesen Samstag geöffnet", "Aperti questo sabato", "Deze zaterdag open"],
  visitas: ["Visitas com hora marcada", "Viewings by appointment", "Visitas con cita", "Visites sur rendez-vous", "Besichtigung nach Termin", "Visite su appuntamento", "Bezichtiging op afspraak"],
  soVideo: ["Hoje atendemos só por vídeo", "Video appointments only today", "Hoy atendemos solo por video", "Aujourd'hui, uniquement en visio", "Heute nur per Video", "Oggi riceviamo solo in video", "Vandaag alleen via video"],
  voltaSegunda: ["Voltamos a atender na segunda-feira", "Back on Monday", "Volvemos a atender el lunes", "Retour lundi", "Ab Montag wieder da", "Torniamo lunedì", "Maandag weer bereikbaar"],
  recesso: ["Em recesso. Respondemos na volta", "On a break. We'll reply when we're back", "En receso. Respondemos a la vuelta", "En congé. Réponse à notre retour", "Betriebsferien. Antwort nach der Rückkehr", "In pausa. Rispondiamo al rientro", "Even gesloten. We antwoorden bij terugkomst"],
});
export type AvisoPronto = keyof (typeof AVISOS)["pt"];

export type FalasGestor = (typeof TEXTOS)[RaizFalas] & {
  novos: Record<TipoDeNovo, string>;
  marcas: Record<Marca, string>;
  marcar: Record<Marca, string>;
  desmarcar: Record<Marca, string>;
  ofertas: Record<Oferta, string>;
  avisos: Record<AvisoPronto, string>;
};

export const GESTOR = Object.fromEntries(
  RAIZES.map((raiz) => [
    raiz,
    {
      ...TEXTOS[raiz],
      novos: NOVOS[raiz],
      marcas: MARCAS[raiz],
      marcar: MARCAR[raiz],
      desmarcar: DESMARCAR[raiz],
      ofertas: OFERTAS[raiz],
      avisos: AVISOS[raiz],
    },
  ]),
) as Record<RaizFalas, FalasGestor>;
