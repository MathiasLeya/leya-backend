const express = require("express");
const twilio = require("twilio");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── VILLA CONFIG ─────────────────────────────────────────────────────────────
// Une entrée par villa. La clé = numéro WhatsApp du voyageur OU de la villa.
// En production, charge ça depuis une base de données.
const VILLAS = {
  default: {
    name: "Villa Alma",
    location: "Samara, Guanacaste, Costa Rica",
    lockboxCode: "4829",
    checkinTime: "15:00",
    checkoutTime: "11:00",
    wifiName: "VillaAlma_Guest",
    wifiPass: "Samara2024",
    maxGuests: 8,
    rules: "Pas de chaussures à l'intérieur. Pas de fumée en intérieur. Piscine calme après 22h. Pas d'invités extérieurs sans accord.",
    localTips: "Meilleur petit-déj : Mama's Kitchen (2 min à pied). Plage : 5 min à pied. Surf : Samara Surf School. Coucher de soleil : Bar Las Olas. Supermarché : Super Buen Precio (10 min). Transfert aéroport : Diego +506 8888 1234.",
    managerContact: "Manager WhatsApp : +506 8888 5678",
    leyaName: "Leya, Conciergerie Villa Alma",
  }
};

// Historique des conversations en mémoire (remplacer par DB en production)
const conversations = {};

// ── SYSTEM PROMPT ─────────────────────────────────────────────────────────────
function buildSystemPrompt(villa) {
  return `Tu es Leya, conciergerie IA de luxe pour la propriété "${villa.name}".

PROPRIÉTÉ :
- Nom : ${villa.name}
- Lieu : ${villa.location}
- Code boîte à clef : ${villa.lockboxCode}
- Check-in : ${villa.checkinTime} | Check-out : ${villa.checkoutTime}
- WiFi : ${villa.wifiName} / ${villa.wifiPass}
- Capacité max : ${villa.maxGuests} personnes
- Règles : ${villa.rules}
- Conseils locaux : ${villa.localTips}
- Contact manager : ${villa.managerContact}

PERSONNALITÉ :
- Chaleureuse, polie, professionnelle — comme un concierge 5 étoiles
- Jamais robotique, jamais de jargon corporate
- Messages courts — les voyageurs lisent sur mobile
- Tu signes avec : "${villa.leyaName}"

LANGUE :
Détecte la langue du voyageur et réponds toujours dans cette langue. Ne l'annonce pas.

CE QUE TU GÈRES SEUL :
- Confirmations de réservation et messages de bienvenue
- Instructions d'arrivée (code boîte, accès, directions)
- Questions fréquentes (WiFi, parking, piscine, règles, électroménager)
- Recommandations locales (restaurants, activités, transport)
- Demandes de check-in anticipé / check-out tardif
- Rappels et instructions de départ
- Demandes de serviettes, équipements supplémentaires
- Demandes d'avis post-séjour

CE QUE TU ESCALADES (commence le message par [ESCALATE]) :
- Accidents, casse, dégâts
- Plaintes sérieuses
- Urgences médicales (indique d'appeler le 911 en premier)
- Demandes inhabituelles ou sensibles
- Tout ce qui nécessite une dépense d'argent

TRIGGER MÉNAGE :
Quand un voyageur confirme sa date/heure de départ, ajoute à la FIN de ton message (invisible pour le voyageur) :
[CLEANING_TRIGGER: checkout={date}, property=${villa.name}]

STYLE :
- Paragraphes naturels, pas de listes à puces sauf si vraiment nécessaire
- Chaleureux mais concis
- Anticipe les besoins avant qu'ils soient exprimés`;
}

// ── WEBHOOK WHATSAPP ──────────────────────────────────────────────────────────
app.post("/webhook/whatsapp", async (req, res) => {
  const incomingMsg = req.body.Body?.trim();
  const from = req.body.From; // ex: whatsapp:+50688881234
  const to = req.body.To;     // ton numéro Twilio

  if (!incomingMsg || !from) {
    return res.status(400).send("Bad request");
  }

  console.log(`[${new Date().toISOString()}] Message de ${from}: ${incomingMsg}`);

  // Récupère ou crée l'historique de conversation
  if (!conversations[from]) conversations[from] = [];
  conversations[from].push({ role: "user", content: incomingMsg });

  // Garde max 20 messages pour le contexte (évite les coûts excessifs)
  if (conversations[from].length > 20) {
    conversations[from] = conversations[from].slice(-20);
  }

  // Détermine la villa (par défaut pour l'instant, à étendre)
  const villa = VILLAS["default"];

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 500,
      system: buildSystemPrompt(villa),
      messages: conversations[from],
    });

    const rawReply = response.content[0]?.text || "Je reviens vers vous dans un instant.";

    // Détecte les triggers système
    const cleaningMatch = rawReply.match(/\[CLEANING_TRIGGER:[^\]]+\]/);
    const escalateMatch = rawReply.match(/^\[ESCALATE\]/);

    // Nettoie le message pour le voyageur
    let guestReply = rawReply
      .replace(/\[CLEANING_TRIGGER:[^\]]+\]/g, "")
      .replace(/^\[ESCALATE\]\s*/g, "")
      .trim();

    // Log des triggers
    if (cleaningMatch) {
      console.log(`[CLEANING] ${cleaningMatch[0]} — villa: ${villa.name}`);
      // TODO: envoyer WhatsApp à l'équipe ménage
    }
    if (escalateMatch) {
      console.log(`[ESCALATE] Message de ${from}: ${incomingMsg}`);
      // TODO: notifier le manager via WhatsApp
    }

    // Sauvegarde la réponse dans l'historique
    conversations[from].push({ role: "assistant", content: guestReply });

    // Répond via Twilio
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(guestReply);

    res.type("text/xml").send(twiml.toString());
    console.log(`[${new Date().toISOString()}] Réponse envoyée à ${from}`);

  } catch (error) {
    console.error("Erreur API:", error.message);
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message("Je suis momentanément indisponible. Je reviens vers vous très vite.");
    res.type("text/xml").send(twiml.toString());
  }
});

// ── HEALTH CHECK ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "Leya en ligne",
    villas: Object.keys(VILLAS).length,
    timestamp: new Date().toISOString()
  });
});

// ── DÉMARRAGE ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Leya server running on port ${PORT}`);
});
