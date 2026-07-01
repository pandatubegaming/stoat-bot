import type { Message } from "stoat.js";
import { getUser, updateBalance } from "../database.js";

export async function balance(message: Message) {
  const user = getUser(message.author!.id);
  await message.channel.sendMessage(`💰 <@${message.author!.id}> has **${user.balance}** coins.`);
}

export async function daily(message: Message) {
  const now = Date.now();
  const user = getUser(message.author!.id);
  const cooldown = 24 * 60 * 60 * 1000;

  if (now - user.daily_last_claimed < cooldown) {
    const remaining = Math.ceil((cooldown - (now - user.daily_last_claimed)) / 1000 / 60);
    await message.channel.sendMessage(`⏳ Try again in **${remaining} minutes**.`);
    return;
  }

  const reward = Math.floor(Math.random() * 500) + 250;
  updateBalance(message.author!.id, reward);
  db.prepare("UPDATE users SET daily_last_claimed = ? WHERE id = ?").run(now, message.author!.id);

  await message.channel.sendMessage(`🎉 You claimed **${reward}** coins!`);
}

export async function give(message: Message, args: string[]) {
  if (args.length < 2) {
    await message.channel.sendMessage("Usage: `!give @user amount`");
    return;
  }

  const targetId = args[0].replace(/[<@>]/g, "");
  const amount = parseInt(args[1]);

  if (isNaN(amount) || amount <= 0) {
    await message.channel.sendMessage("Enter a valid positive number.");
    return;
  }

  const sender = getUser(message.author!.id);
  if (sender.balance < amount) {
    await message.channel.sendMessage("❌ You don't have enough coins.");
    return;
  }

  updateBalance(message.author!.id, -amount);
  updateBalance(targetId, amount);
  await message.channel.sendMessage(`✅ Transferred **${amount}** coins to <@${targetId}>.`);
}

export async function gamble(message: Message, args: string[]) {
  const amount = parseInt(args[0]);
  if (isNaN(amount) || amount <= 0) {
    await message.channel.sendMessage("Usage: `!gamble amount`");
    return;
  }

  const user = getUser(message.author!.id);
  if (user.balance < amount) {
    await message.channel.sendMessage("❌ Not enough coins.");
    return;
  }

  const win = Math.random() < 0.45;
  const result = win ? amount : -amount;
  updateBalance(message.author!.id, result);

  await message.channel.sendMessage(
    win ? `🎰 You won **${amount}** coins!` : `😢 You lost **${amount}** coins.`
  );
}

export async function slots(message: Message, args: string[]) {
  const amount = parseInt(args[0]);
  if (isNaN(amount) || amount <= 0) {
    await message.channel.sendMessage("Usage: `!slots amount`");
    return;
  }

  const user = getUser(message.author!.id);
  if (user.balance < amount) {
    await message.channel.sendMessage("❌ Not enough coins.");
    return;
  }

  const emojis = ["🍒", "🍋", "🍊", "🍇", "💎", "7️⃣"];
  const reel = () => emojis[Math.floor(Math.random() * emojis.length)];
  const result = [reel(), reel(), reel()];
  const won = result[0] === result[1] && result[1] === result[2];
  const multiplier = won ? (result[0] === "💎" ? 5 : result[0] === "7️⃣" ? 10 : 2) : 0;
  const reward = won ? amount * multiplier : -amount;

  updateBalance(message.author!.id, reward);
  await message.channel.sendMessage(
    `🎰 ${result.join(" ")} — ${won ? `You won **${reward}** coins!` : `You lost **${amount}** coins.`}`
  );
}

export async function leaderboard(message: Message) {
  const rows = db.prepare("SELECT id, balance FROM users ORDER BY balance DESC LIMIT 10").all() as any[];
  if (rows.length === 0) {
    await message.channel.sendMessage("No users found.");
    return;
  }
  const lb = rows.map((u, i) => `${i + 1}. <@${u.id}> — **${u.balance}** coins`).join("\n");
  await message.channel.sendMessage(`🏆 **Leaderboard**\n${lb}`);
}