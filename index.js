  
const express = require("express");  
const { google } = require("googleapis");  
  
const app = express();  
app.use(express.json());  
  
const TOKEN = process.env.BOT_TOKEN;  
const SHEET_ID = process.env.SPREADSHEET_ID;  
const WEBHOOK_URL = process.env.RENDER_EXTERNAL_URL;  
  
if (!TOKEN || !SHEET_ID) {  
  throw new Error("BOT_TOKEN yoki SPREADSHEET_ID sozlanmagan");  
}  
  
const telegram = `https://api.telegram.org/bot${TOKEN}`;  
  
async function sendMessage(chatId, text, keyboard) {  
  const response = await fetch(`${telegram}/sendMessage`, {  
    method: "POST",  
    headers: { "Content-Type": "application/json" },  
    body: JSON.stringify({  
      chat_id: chatId,  
      text,  
      ...(keyboard ? { reply_markup: keyboard } : {})  
    })  
  });  
  return response.json();  
}  
  
async function getSheets() {  
  const credentials = JSON.parse(  
    process.env.GOOGLE_CREDENTIALS_JSON  
  );  
  
  const auth = new google.auth.GoogleAuth({  
    credentials,  
    scopes: [  
      "https://www.googleapis.com/auth/spreadsheets"  
    ]  
  });  
  
  return google.sheets({ version: "v4", auth });  
}  
  
app.get("/", (req, res) => {  
  res.send("AVE SERVICE ishlayapti");  
});  
  
app.post("/webhook", async (req, res) => {  
  res.sendStatus(200);  
  
  try {  
    const message = req.body.message;  
    if (!message) return;  
  
    const chatId = message.chat.id;  
    const text = message.text;  
  
    if (text === "/start") {  
      await sendMessage(chatId,  
        "AVE SERVICE ga xush kelibsiz!\nTilni tanlang:",  
        {  
          keyboard: [  
            [{ text: "🇺🇿 O‘zbekcha" }],  
            [{ text: "🇷🇺 Русский" }]  
          ],  
          resize_keyboard: true  
        }  
      );  
      return;  
    }  
  
    if (text === "🇺🇿 O‘zbekcha" || text === "🇷🇺 Русский") {  
      await sendMessage(chatId,  
        "Kerakli bo‘limni tanlang:",  
        {  
          keyboard: [  
            [{ text: "MIJOZ" }],  
            [{ text: "XODIM (USTA)" }]  
          ],  
          resize_keyboard: true  
        }  
      );  
      return;  
    }  
  
    if (text === "MIJOZ" || text === "XODIM (USTA)") {  
      await sendMessage(chatId,  
        "Bo‘lim tanlandi. Keyingi funksiyalar ulanadi."  
      );  
    }  
  } catch (error) {  
    console.error("Bot xatosi:", error);  
  }  
});  
  
async function start() {  
  const sheets = await getSheets();  
  
  await sheets.spreadsheets.get({  
    spreadsheetId: SHEET_ID  
  });  
  
  const port = process.env.PORT || 3000;  
  
  app.listen(port, async () => {  
    console.log("AVE SERVICE server ishga tushdi");  
  
    if (WEBHOOK_URL) {  
      const response = await fetch(`${telegram}/setWebhook`, {  
        method: "POST",  
        headers: { "Content-Type": "application/json" },  
        body: JSON.stringify({  
          url: `${WEBHOOK_URL}/webhook`  
        })  
      });  
  
      console.log("Webhook:", await response.json());  
    }  
  });  
}  
  
start().catch(console.error);  
