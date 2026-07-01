import type { Message } from "stoat.js";
import { logInfraction, getInfractions, getPrefix, setPrefix } from "../database.js";

function isModerator(message: Message): boolean {
  // In production, check for "MANAGE_GUILD" permission or a configured role.
  // Example: return message.member?.permissions.has("MANAGE_GUILD") ?? false;
  return true; // <-- REPLACE with proper permission logic!
}

export async function kick(message: Message, args: string[]) {
  if (!isModerator(message)) {
    await message.channel.sendMessage("❌ You don't have permission.");
    return;
  }

  const targetId = args[0]?.replace(/[<@>]/g, "");
  if (!targetId) {
    await message.channel.sendMessage("Usage: `!kick @user [reason]`");
    return;
  }

  const reason = args.slice(1).join(" ") || "No reason provided.";
  try {
    await message.server?.kickMember(targetId);
    logInfraction(targetId, message.author!.id, "kick", reason);
    await message.channel.sendMessage(`👢 <@${targetId}> was kicked. Reason: ${reason}`);
  } catch {
    await message.channel.sendMessage("❌ Failed to kick that user.");
  }
}

export async function ban(message: Message, args: string[]) {
  if (!isModerator(message)) {
    await message.channel.sendMessage("❌ You don't have permission.");
    return;
  }

  const targetId = args[0]?.replace(/[<@>]/g, "");
  if (!targetId) {
    await message.channel.sendMessage("Usage: `!ban @user [reason]`");
    return;
  }

  const reason = args.slice(1).join(" ") || "No reason provided.";
  try {
    await message.server?.banUser(targetId);
    logInfraction(targetId, message.author!.id, "ban", reason);
    await message.channel.sendMessage(`🔨 <@${targetId}> was banned. Reason: ${reason}`);
  } catch {
    await message.channel.sendMessage("❌ Failed to ban that user.");
  }
}

export async function warn(message: Message, args: string[]) {
  if (!isModerator(message)) {
    await message.channel.sendMessage("❌ You don't have permission.");
    return;
  }

  const targetId = args[0]?.replace(/[<@>]/g, "");
  if (!targetId) {
    await message.channel.sendMessage("Usage: `!warn @user <reason>`");
    return;
  }

  const reason = args.slice(1).join(" ") || "No reason provided.";
  logInfraction(targetId, message.author!.id, "warn", reason);
  await message.channel.sendMessage(`⚠️ <@${targetId}> was warned. Reason: ${reason}`);
}

export async function infractions(message: Message, args: string[]) {
  const targetId = args[0]?.replace(/[<@>]/g, "") || message.author!.id;
  const rows = getInfractions(targetId);

  if (rows.length === 0) {
    await message.channel.sendMessage(`<@${targetId}> has no infractions.`);
    return;
  }

  const list = rows
    .map(
      (r: any, i: number) =>
        `${i + 1}. **${r.type}** — ${r.reason} (by <@${r.moderator_id}> on ${new Date(r.created_at).toLocaleDateString()})`
    )
    .join("\n");
  await message.channel.sendMessage(`📋 **Infractions for <@${targetId}>**\n${list}`);
}

export async function clear(message: Message, args: string[]) {
  if (!isModerator(message)) {
    await message.channel.sendMessage("❌ You don't have permission.");
    return;
  }

  const count = parseInt(args[0]);
  if (isNaN(count) || count < 1 || count > 100) {
    await message.channel.sendMessage("Usage: `!clear <1-100>`");
    return;
  }

  try {
    const msgs = await message.channel.fetchMessages({ limit: count });
    const ids = msgs.map((m) => m.id);
    await message.channel.deleteMessages(ids);
    const sent = await message.channel.sendMessage(`🧹 Deleted **${ids.length}** messages.`);
    setTimeout(() => sent.delete(), 3000);
  } catch {
    await message.channel.sendMessage("❌ Failed to clear messages.");
  }
}

export async function setPrefixCommand(message: Message, args: string[]) {
  if (!isModerator(message)) {
    await message.channel.sendMessage("❌ You don't have permission.");
    return;
  }

  const newPrefix = args[0];
  if (!newPrefix) {
    await message.channel.sendMessage("Usage: `!prefix <new_prefix>`");
    return;
  }

  setPrefix(message.server!.id, newPrefix);
  await message.channel.sendMessage(`✅ Prefix changed to \`${newPrefix}\`.`);
}