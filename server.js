const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const HOSPITABLE_TOKEN = process.env.HOSPITABLE_API_TOKEN;
const HOSPITABLE_API = "https://api.hospitable.com";

// ── MÉMOIRE CONVERSATIONS ────────────────────────────────────────────────────
const conversations = {};

// ── CONFIG VILLAS ────────────────────────────────────────────────────────────
// À terme : charger depuis base de données
// Pour l'instant : une config par property_id Hospitable
const VILLA_CONFIGS = {
  default: {
    name: "Villa",
    location: "",
    lockboxCode: "",
    checkinTime: "15:00",
    checkoutTime: "11:00",
    wifiName: "",
    wifiPass: "",
    maxGuests: 8,
    rules: "Respecter le voisinage. Pas de fêtes.",
    localTips: "",
    managerContact: process.env.MANAGER_WHATSAPP || "",
    leyaName: "Leya Concierge",
  }
};

function getVillaConfig(propertyId) {
  return VILLA_CONFIGS[propertyId] || VILLA_CONFIGS["default"];
}

// ── SYSTEM PROMPT ─────────────────────────────────────────────────────────────
function buildSystemPrompt(villa, reservation) {
  const guestInfo = reservation
    ? `Voyageur actuel : ${reservation.guest_name}, arrivée ${reservation.check_in}, départ ${reservation.check_out}, ${reservation.guests_count} personnes.`
    : "Aucune réservation active en ce moment.";

  return `Tu es Leya, conciergerie IA de luxe pour "${villa.name}".

PROPRIÉTÉ :
- Nom : ${villa.name}
- Lieu : ${villa.location}
- Code accès : ${villa.lockboxCode}
- Check-in : ${villa.checkinTime} | Check-out : ${villa.checkoutTime}
- WiFi : ${villa.wifiName} / ${villa.wifiPass}
- Capacité : ${villa.maxGuests} personnes max
- Règles : ${villa.rules}
- Conseils locaux : ${villa.localTips}
- Contact manager : ${villa.managerContact}

RÉSERVATION EN COURS : ${guestInfo}

PERSONNALITÉ :
- Chaleureuse, polie, professionnelle — concierge 5 étoiles
- Jamais robotique. Messages courts — les voyageurs lisent sur mobile.
- Tu signes : "${villa.leyaName}"

LANGUE : Détecte la langue du voyageur, réponds toujours dans cette langue.

CE QUE TU GÈRES SEUL :
- Bienvenue, confirmation de réservation
- Instructions d'arrivée (code, accès, directions)
- WiFi, parking, piscine, règles, électroménager
- Recommandations locales
- Check-in anticipé / check-out tardif (avec jugement)
- Rappels de départ
- Serviettes, équipements supplémentaires
- Demandes d'avis post-séjour

CE QUE TU ESCALADES (commence par [ESCALATE]) :
- Accidents, casse, dégâts
- Plaintes sérieuses
- Urgences médicales (indique d'appeler le 911 d'abord)
- Demandes inhabituelles
- Tout ce qui nécessite une dépense

TRIGGER MÉNAGE :
Quand un voyageur confirme son départ, ajoute EN FIN de message (invisible) :
[CLEANING_TRIGGER: checkout={date}, property=${villa.name}]

STYLE : Paragraphes naturels. Chaleureux mais concis.`;
}

// ── APPEL API HOSPITABLE ──────────────────────────────────────────────────────
async function hospitable(method, path, body = null) {
  const opts = {
    method,
    headers: {
      "Authorization": `Bearer ${HOSPITABLE_TOKEN}`,
      "Content-Type": "application/json",
      "Accept": "application/json"
    }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${HOSPITABLE_API}${path}`, opts);
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Hospitable API ${res.status}: ${err}`);
  }
  return res.json();
}

// Envoie un message au voyageur via Hospitable
async function sendMessage(conversationId, text) {
  return hospitable("POST", `/v1/conversations/${conversationId}/messages`, {
    message: text
  });
}

// Récupère la réservation active d'une propriété
async function getActiveReservation(propertyId) {
  try {
    const data = await hospitable("GET", `/v1/properties/${propertyId}/reservations?status=accepted`);
    const now = new Date();
    return data.data?.find(r => {
      const checkin = new Date(r.check_in);
      const checkout = new Date(r.check_out);
      return checkin <= now && checkout >= now;
    }) || null;
  } catch {
    return null;
  }
}

// ── WEBHOOK HOSPITABLE ────────────────────────────────────────────────────────
app.post("/webhook/hospitable", async (req, res) => {
  // Répondre immédiatement à Hospitable (évite les timeouts)
  res.status(200).json({ received: true });

  const event = req.body;
  console.log(`[WEBHOOK] Event type: ${event.event_type}`, JSON.stringify(event).substring(0, 200));

  // On traite uniquement les nouveaux messages des voyageurs
  if (event.event_type !== "conversation.message.created") return;
  if (event.data?.sender_type !== "guest") return;

  const { conversation_id, property_id, message, sender_name } = event.data;

  if (!message || !conversation_id) {
    console.log("[SKIP] Message vide ou pas de conversation_id");
    return;
  }

  console.log(`[MESSAGE] ${sender_name} (prop:${property_id}): ${message}`);

  // Initialise l'historique de conversation
  const convKey = conversation_id;
  if (!conversations[convKey]) conversations[convKey] = [];
  conversations[convKey].push({ role: "user", content: message });

  // Garde max 20 messages
  if (conversations[convKey].length > 20) {
    conversations[convKey] = conversations[convKey].slice(-20);
  }

  // Config villa + réservation active
  const villa = getVillaConfig(property_id);
  const reservation = await getActiveReservation(property_id);

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 500,
      system: buildSystemPrompt(villa, reservation),
      messages: conversations[convKey],
    });

    const rawReply = response.content[0]?.text || "Je reviens vers vous dans un instant.";

    // Détecte les triggers système
    const cleaningMatch = rawReply.match(/\[CLEANING_TRIGGER:[^\]]+\]/);
    const escalateMatch = rawReply.match(/\[ESCALATE\]/);

    // Nettoie le message pour le voyageur
    const guestReply = rawReply
      .replace(/\[CLEANING_TRIGGER:[^\]]+\]/g, "")
      .replace(/\[ESCALATE\]\s*/g, "")
      .trim();

    // Log des triggers système
    if (cleaningMatch) {
      console.log(`[CLEANING TRIGGER] ${cleaningMatch[0]}`);
      // TODO: notifier équipe ménage via WhatsApp
    }

    if (escalateMatch) {
      console.log(`[ESCALATE] Conversation ${conversation_id} — message: ${message}`);
      // TODO: notifier le manager via WhatsApp
    }

    // Sauvegarde la réponse
    conversations[convKey].push({ role: "assistant", content: guestReply });

    // Envoie la réponse via Hospitable → Airbnb/Booking/Vrbo
    await sendMessage(conversation_id, guestReply);
    console.log(`[SENT] Réponse envoyée pour conversation ${conversation_id}`);

  } catch (error) {
    console.error("[ERROR]", error.message);
  }
});

// ── HEALTH CHECK ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "Leya en ligne ✦",
    timestamp: new Date().toISOString(),
    version: "2.0 — Hospitable"
  });
});

// ── PORT ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✦ Leya server running on port ${PORT}`);
});
