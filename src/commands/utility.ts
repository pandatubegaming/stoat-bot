import type { Message } from "stoat.js";
import { getPrefix } from "../database.js";

let client: any; // We'll set this in the router

export function setClient(c: any) {
  client = c;
}

export async function ping(message: Message) {
  const start = Date.now();
  const sent = await message.channel.sendMessage("Pong!");
  const latency = Date.now() - start;
  await sent.edit(`🏓 Pong! **${latency}ms**`);
}

export async function serverInfo(message: Message) {
  const server = message.server!;
  const info = [
    `📋 **Server: ${server.name}**`,
    `🆔 ID: ${server.id}`,
    `👤 Owner: <@${server.ownerId}>`,
    `👥 Members: ${server.members?.size ?? "?"}`,
    `📅 Created: ${new Date(server.createdAt).toLocaleDateString()}`,
  ].join("\n");
  await message.channel.sendMessage(info);
}

export async function userInfo(message: Message, args: string[]) {
  const targetId = args[0]?.replace(/[<@>]/g, "") || message.author!.id;
  const user = await client.users.fetch(targetId);
  if (!user) {
    await message.channel.sendMessage("❌ User not found.");
    return;
  }

  const member = message.server?.members?.get(targetId);
  const info = [
    `👤 **${user.username}**`,
    `🆔 ${user.id}`,
    `📅 Joined Stoat: ${new Date(user.createdAt).toLocaleDateString()}`,
    member ? `📥 Joined server: ${new Date(member.joinedAt).toLocaleDateString()}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  await message.channel.sendMessage(info);
}

export async function avatar(message: Message, args: string[]) {
  const targetId = args[0]?.replace(/[<@>]/g, "") || message.author!.id;
  const user = await client.users.fetch(targetId);
  if (!user) {
    await message.channel.sendMessage("❌ User not found.");
    return;
  }

  const avatarUrl = user.avatarURL ?? user.defaultAvatarURL;
  await message.channel.sendMessage(`🖼️ **${user.username}**'s avatar: ${avatarUrl}`);
}

export async function help(message: Message) {
  const prefix = getPrefix(message.server.id);
  const helpText = `
**📖 Stoat Bot Commands**

**Economy / Fun**
\`${prefix}balance\` — Check your coins
\`${prefix}daily\` — Claim daily reward
\`${prefix}give @user amount\` — Give coins
\`${prefix}gamble amount\` — 50/50 gamble
\`${prefix}slots amount\` — Play slots
\`${prefix}leaderboard\` — Top 10 richest

**Moderation**
\`${prefix}kick @user [reason]\` — Kick a member
\`${prefix}ban @user [reason]\` — Ban a member
\`${prefix}warn @user reason\` — Warn a member
\`${prefix}infractions [@user]\` — View infractions
\`${prefix}clear <1-100>\` — Bulk delete messages
\`${prefix}prefix <new>\` — Change bot prefix

**Utility**
\`${prefix}ping\` — Bot latency
\`${prefix}serverinfo\` — Server info
\`${prefix}userinfo [@user]\` — User info
\`${prefix}avatar [@user]\` — User avatar
\`${prefix}help\` — Show this help
  `;
  await message.channel.sendMessage(helpText);
}