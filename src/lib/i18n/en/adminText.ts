/** The admin dashboard (`/admin`, admins only): member counts, the newest members and which services have keys. */
export const adminText = {
  metaTitle: "Admin · Uran",
  title: "Admin dashboard",
  openStudio: "Open the studio",
  loadFailed: "Could not load the members. Try again in a moment.",
  stats: {
    total: "Members",
    newThisWeek: "Joined in the last 7 days",
    activeThisWeek: "Active in the last 7 days",
  },
  members: {
    title: "Newest members",
    name: "Name",
    email: "Email",
    joined: "Joined",
    lastActive: "Last active",
    noName: "No name",
    never: "Not yet",
    banned: "Banned",
    empty: "No members yet.",
  },
  services: {
    title: "Services",
    accounts: "Accounts (Clerk)",
    database: "Database",
    databaseStates: { postgres: "Connected", local: "Local, for development", none: "Not connected" },
    photoReaders: "Photo readers",
    on: "On",
    noKey: "No key",
    local: "Local, tried last",
    readerNames: { claude: "Claude", gemini: "Gemini", groq: "Groq", ollama: "Ollama" },
  },
};
