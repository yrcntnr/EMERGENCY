// Emoji catalog (compact) + keyword suggestion (TR + EN).
export interface EmojiCategory {
  id: string;
  label: string;
  icon: string; // ionicon name
  emojis: string[];
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  { id: "recent", label: "Recent", icon: "time-outline", emojis: [] },
  {
    id: "smileys", label: "Smileys", icon: "happy-outline",
    emojis: "😀 😃 😄 😁 😆 😅 😂 🤣 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 😋 😛 😜 🤪 😝 🤗 🤭 🤫 🤔 😐 😑 😶 🙄 😏 😴 😪 😵 🤯 😎 🥳 😢 😭 😤 😠 😡 🥺 😱 😨 😰".split(" "),
  },
  {
    id: "people", label: "People", icon: "people-outline",
    emojis: "👍 👎 👌 ✌️ 🤞 🤟 🤘 👏 🙌 🙏 💪 🤝 👋 ✋ 🖐️ 🤙 👀 🧠 👶 🧒 👦 👧 🧑 👨 👩 🧓 👴 👵 💃 🕺 👨‍👩‍👧 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍".split(" "),
  },
  {
    id: "animals", label: "Animals", icon: "paw-outline",
    emojis: "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦅 🦉 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐢 🐍 🦎 🐙 🦑 🦐 🐬 🐳 🐟 🌸".split(" "),
  },
  {
    id: "food", label: "Food", icon: "fast-food-outline",
    emojis: "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🍆 🥔 🥕 🌽 🌶️ 🍞 🧀 🍗 🍔 🍟 🍕 🌭 🥪 🌮 🍜 🍣 🍰 🎂 🍫 🍩 ☕ 🍺".split(" "),
  },
  {
    id: "travel", label: "Travel", icon: "airplane-outline",
    emojis: "🚗 🚕 🚙 🚌 🏎️ 🚓 🚑 🚒 🚚 🚲 🛵 🏍️ ✈️ 🚀 🚁 ⛵ 🚤 🚢 🚂 🚆 🗺️ 🗽 🗼 🏰 🏝️ 🏖️ ⛰️ 🌋 🏕️ 🌅 🌇 🌉 🌆 🏙️ 🌃 🌍 🌎 🌏 ⭐ 🌙".split(" "),
  },
  {
    id: "activities", label: "Activities", icon: "football-outline",
    emojis: "⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥅 🏒 🏑 🏏 ⛳ 🏹 🎣 🥊 🥋 ⛸️ 🎿 🛷 🏆 🎮 🎯 🎲 🎰 🎳 🎨 🎬 🎤 🎧 🎸 🎹 🥁 🎺 🎻 🎉 🎊 🎁".split(" "),
  },
  {
    id: "objects", label: "Objects", icon: "bulb-outline",
    emojis: "⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💡 🔦 📷 📸 📹 🎥 📺 📻 ⏰ ⏳ 📚 ✏️ 🖊️ 📌 📎 ✂️ 🔑 🔒 🔓 💰 💳 💎 🔔 📢 🔋 🔌 🧲 🧭 🕯️ 💊 🩹 ✅ ❌".split(" "),
  },
  {
    id: "symbols", label: "Symbols", icon: "heart-outline",
    emojis: "❤️ 💔 💯 ✨ 🔥 ⭐ 🌟 💫 ⚡ 💥 💦 💨 🎵 🎶 ➕ ➖ ✔️ ❓ ❗ 💤 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🔺 🔻 🔶 🔷 ♻️ ✅ 🆗 🆕 🔝 💠 🔘".split(" "),
  },
  {
    id: "flags", label: "Flags", icon: "flag-outline",
    emojis: "🇹🇷 🇺🇸 🇬🇧 🇩🇪 🇫🇷 🇪🇸 🇮🇹 🇷🇺 🇯🇵 🇰🇷 🇨🇳 🇮🇳 🇧🇷 🇨🇦 🇦🇺 🇳🇱 🇸🇪 🇳🇴 🇩🇰 🇫🇮 🇵🇹 🇬🇷 🇵🇱 🇺🇦 🇸🇦 🇦🇪 🇪🇬 🇿🇦 🇲🇽 🏳️ 🏴 🏁 🚩 🏳️‍🌈".split(" "),
  },
];

// keyword -> emoji suggestions (Turkish + English)
const KEYWORDS: Record<string, string[]> = {
  mutlu: ["😊", "😄", "🥳", "😁"],
  happy: ["😊", "😄", "🥳", "😁"],
  üzgün: ["😢", "😭", "🥺"],
  sad: ["😢", "😭", "🥺"],
  aşk: ["❤️", "😍", "🥰", "💕"],
  love: ["❤️", "😍", "🥰", "💕"],
  seviyorum: ["❤️", "🥰", "😍"],
  gülmek: ["😂", "🤣", "😅"],
  laugh: ["😂", "🤣", "😅"],
  ateş: ["🔥"],
  fire: ["🔥"],
  kalp: ["❤️", "💛", "💚", "💙"],
  heart: ["❤️", "💛", "💚", "💙"],
  yıldız: ["⭐", "🌟", "✨"],
  star: ["⭐", "🌟", "✨"],
  kahve: ["☕"],
  coffee: ["☕"],
  pizza: ["🍕"],
  futbol: ["⚽"],
  parti: ["🥳", "🎉", "🎊"],
  party: ["🥳", "🎉", "🎊"],
  teşekkür: ["🙏", "😊"],
  thanks: ["🙏", "😊"],
  ok: ["👍", "👌", "✅"],
  tamam: ["👍", "👌", "✅"],
};

export function emojiSuggest(word: string): string[] {
  return KEYWORDS[word.toLowerCase()] ?? [];
}
