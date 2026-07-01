import { Client } from "stoat.js";
import dotenv from "dotenv";
dotenv.config();

const client = new Client();
client.on("ready", () => console.log("Ready!"));
client.on("message", (msg) => {
  console.log("Message:", msg.content);
  if (msg.content === "!ping") msg.channel.sendMessage("Pong!");
});
client.loginBot(process.env.BOT_TOKEN!);