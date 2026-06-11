const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const TOKEN = "TU_TOKEN_TEMPORAL"; // cambia esto
const VERIFY_TOKEN = "verifica123"; // lo eliges tú

// Verificación del webhook con Meta
app.get("/webhook", (req, res) => {
  let mode = req.query["hub.mode"];
  let token = req.query["hub.verify_token"];
  let challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verificado");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Recibir mensajes
app.post("/webhook", async (req, res) => {
  const body = req.body;

  if (body.object) {
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const message = changes?.value?.messages?.[0];

    if (message) {
      const from = message.from;
      const text = message.text.body;
      console.log("Mensaje recibido:", text);

      // Enviar respuesta automática
      await axios.post(
        "https://graph.facebook.com/v19.0/YOUR_PHONE_NUMBER_ID/messages",
        {
          messaging_product: "whatsapp",
          to: from,
          text: { body: "¡Hola! Gracias por tu mensaje. Pronto te responderemos 😊" },
        },
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

app.listen(3000, () => {
  console.log("Bot corriendo en http://localhost:3000");
});