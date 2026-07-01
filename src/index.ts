import { Client } from "stoat.js";
import dotenv from "dotenv";
import { getPrefix } from "./database.js";
import { handleCommand, setClient } from "./commands/index.js";

dotenv.config();

const client = new Client();
setClient(client);

client.on("ready", async () => {
  console.info(`✅ Logged in as ${client.user?.username}!`);
});

client.on("message", async (message) => {
  if (message.author?.bot || !message.server) return;

  const prefix = getPrefix(message.server.id);
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const command = args.shift()?.toLowerCase();
  if (!command) return;

  try {
    await handleCommand(message, command, args);
  } catch (err) {
    console.error(`Error in command ${command}:`, err);
    await message.channel.sendMessage("❌ An error occurred while processing that command.");
  }
});

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error("❌ BOT_TOKEN is missing in .env file!");
  process.exit(1);
}

client.loginBot(token);