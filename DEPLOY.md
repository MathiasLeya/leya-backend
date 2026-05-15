# Leya Backend — Guide de déploiement

## 1. GitHub — Push le code

```bash
git init
git add .
git commit -m "Leya backend v1"
git remote add origin https://github.com/TON_USERNAME/leya-backend.git
git push -u origin main
```

## 2. Railway — Déployer le serveur

1. Va sur railway.app → "New Project" → "Deploy from GitHub"
2. Sélectionne ton repo `leya-backend`
3. Railway détecte automatiquement Node.js et lance `npm start`

### Variables d'environnement sur Railway
Dans ton projet Railway → "Variables" → ajoute :

```
ANTHROPIC_API_KEY     =  sk-ant-... (ta nouvelle clé)
TWILIO_ACCOUNT_SID    =  AC...
TWILIO_AUTH_TOKEN     =  ...
```

4. Railway te donne une URL publique : `https://leya-backend-xxx.railway.app`
   C'est ton webhook URL — note-la bien.

## 3. Twilio — Connecter WhatsApp

### Option A : Sandbox (gratuit pour tester aujourd'hui)
1. Console Twilio → Messaging → Try it out → Send a WhatsApp message
2. Suis les instructions pour activer le sandbox
3. Dans "Sandbox Settings" → "When a message comes in" :
   ```
   https://leya-backend-xxx.railway.app/webhook/whatsapp
   ```
   Méthode : HTTP POST

### Option B : Numéro réel (pour production)
1. Console Twilio → Phone Numbers → Buy a number
2. Choisis un numéro avec WhatsApp capability (~1$/mois)
3. Active WhatsApp Business sur ce numéro
4. Configure le webhook comme ci-dessus

## 4. Tester

Envoie un WhatsApp au numéro Twilio :
```
"Bonjour, quand pouvons-nous arriver demain ?"
```

Leya doit répondre en moins de 5 secondes.

## 5. Configurer une villa client

Dans `server.js`, modifie l'objet `VILLAS` :

```javascript
const VILLAS = {
  default: {
    name: "Villa du client",
    location: "Adresse complète",
    lockboxCode: "CODE",
    checkinTime: "15:00",
    checkoutTime: "11:00",
    wifiName: "NomWifi",
    wifiPass: "MotDePasse",
    maxGuests: 8,
    rules: "Règles de la maison...",
    localTips: "Conseils locaux...",
    managerContact: "WhatsApp manager : +XXX",
    leyaName: "Leya, Conciergerie Villa X",
  }
};
```

Push sur GitHub → Railway redéploie automatiquement en 1 minute.

## Coûts mensuels

| Service       | Coût         |
|---------------|--------------|
| Railway       | ~5$/mois     |
| Twilio numéro | ~1$/mois     |
| Claude Haiku  | ~0.10$ / 100 messages |
| **Total**     | **~6$/mois** |

Tu factures 150€/villa/mois. Marge nette dès le premier client.
