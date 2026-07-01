import type { Message } from "stoat.js";
import * as economy from "./economy.js";
import * as moderation from "./moderation.js";
import * as utility from "./utility.js";
import { getPrefix } from "../database.js";
import { Client } from "stoat.js";

let client: Client;

export function setClient(c: Client) {
  client = c;
  utility.setClient(c);
}

export async function handleCommand(message: Message, command: string, args: string[]) {
  const userId = message.author?.id;
  if (!userId) return;

  // Economy
  if (command === "balance" || command === "bal") return economy.balance(message);
  if (command === "daily") return economy.daily(message);
  if (command === "give") return economy.give(message, args);
  if (command === "gamble") return economy.gamble(message, args);
  if (command === "slots") return economy.slots(message, args);
  if (command === "leaderboard" || command === "lb") return economy.leaderboard(message);

  // Moderation
  if (command === "kick") return moderation.kick(message, args);
  if (command === "ban") return moderation.ban(message, args);
  if (command === "warn") return moderation.warn(message, args);
  if (command === "infractions") return moderation.infractions(message, args);
  if (command === "clear") return moderation.clear(message, args);
  if (command === "prefix") return moderation.setPrefixCommand(message, args);

  // Utility
  if (command === "ping") return utility.ping(message);
  if (command === "serverinfo") return utility.serverInfo(message);
  if (command === "userinfo" || command === "whois") return utility.userInfo(message, args);
  if (command === "avatar") return utility.avatar(message, args);
  if (command === "help") return utility.help(message);

  // Fallback
  await message.channel.sendMessage(`Unknown command. Type \`${getPrefix(message.server.id)}help\` for a list.`);
}