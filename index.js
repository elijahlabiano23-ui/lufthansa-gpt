const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  REST,
  Routes,
  Events
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const ranks = [
  // Executive
  "👑 Owner",
  "🏢 President",
  "📋 Vice President",
  "💼 Chief Executive Officer",
  "💼 Chief Operating Officer",
  "💰 Chief Financial Officer",
  "⚖️ Chief Administrative Officer",

  // Operations
  "🛫 Director of Operations",
  "📋 Deputy Director of Operations",
  "🎖️ Operations Manager",
  "📑 Assistant Operations Manager",
  "🗂️ Operations Supervisor",
  "📌 Operations Officer",

  // Flight Crew
  "👨‍🏫 Chief Pilot",
  "🎓 Deputy Chief Pilot",
  "⭐ Senior Captain",
  "🥇 Training Captain",
  "✈️ Captain",
  "🧑‍✈️ First Officer",
  "🛫 Junior First Officer",
  "📚 Trainee Pilot",
  "📖 Student Pilot",

  // Training
  "🎓 Head of Training",
  "👨‍🏫 Training Manager",
  "📋 Flight Instructor",
  "📝 Assistant Instructor",
  "🔰 Training Officer",

  // Ground Operations
  "🏢 Ground Operations Manager",
  "🛬 Ground Supervisor",
  "🧳 Ground Crew",
  "🎧 Dispatcher",
  "📡 ATC Coordinator",

  // Human Resources
  "👔 HR Director",
  "📋 HR Manager",
  "📝 HR Supervisor",
  "🤝 Recruitment Officer",
  "📄 HR Assistant",

  // Special
  "🏆 Flight Legend",
  "🎖️ Honorary Captain",
  "🌟 Distinguished Member",
  "🔒 Retired Executive",
  "⚜️ VIP Member"
];

client.once(Events.ClientReady, async () => {
  console.log(`${client.user.tag} is online!`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    {
      body: [{
        name: "setup-ranks",
        description: "Automatically create all Lufthansa airline ranks",
        default_member_permissions:
          PermissionFlagsBits.ManageRoles.toString()
      }]
    }
  );

  console.log("Rank command registered!");
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "setup-ranks") {
    if (!interaction.memberPermissions.has(
      PermissionFlagsBits.ManageRoles
    )) {
      return interaction.reply({
        content: "You need Manage Roles permission!",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;

    if (!guild.members.me.permissions.has(
      PermissionFlagsBits.ManageRoles
    )) {
      return interaction.editReply(
        "I need Manage Roles permission!"
      );
    }

    let created = 0;
    let existing = 0;
    let failed = 0;

    for (const rank of ranks) {
      const found = guild.roles.cache.find(
        role => role.name === rank
      );

      if (found) {
        existing++;
        continue;
      }

      try {
        await guild.roles.create({
          name: rank,
          reason: "Lufthansa GPT rank setup"
        });

        created++;
      } catch (error) {
        console.error(`Could not create ${rank}:`, error);
        failed++;
      }
    }

    await interaction.editReply(
      `✈️ **Lufthansa GPT Rank Setup Complete!**\n\n` +
      `✅ Created: ${created}\n` +
      `♻️ Already existed: ${existing}\n` +
      `❌ Failed: ${failed}\n` +
      `🏆 Total ranks: ${ranks.length}`
    );
  }
});

client.login(TOKEN);
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require("discord.js");

const fs = require("node:fs");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Missing DISCORD_TOKEN, CLIENT_ID or GUILD_ID");
}

const rankIds = (process.env.RANK_ROLE_IDS || "")
  .split(",")
  .map(id => id.trim())
  .filter(Boolean);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// Simple local data storage
const FILE = "./data.json";

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return { flights: [], warnings: [] };
  }
}

let data = loadData();

function saveData() {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

const admin = PermissionFlagsBits.ManageGuild;

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check bot status"),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all commands"),

  new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Check a pilot's rank")
    .addUserOption(o =>
      o.setName("member").setDescription("Pilot").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("setrank")
    .setDescription("Assign a rank to a pilot")
    .setDefaultMemberPermissions(admin)
    .addUserOption(o =>
      o.setName("member").setDescription("Pilot").setRequired(true)
    )
    .addRoleOption(o =>
      o.setName("rank").setDescription("New rank").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("promote")
    .setDescription("Promote a pilot to a selected rank")
    .setDefaultMemberPermissions(admin)
    .addUserOption(o =>
      o.setName("member").setDescription("Pilot").setRequired(true)
    )
    .addRoleOption(o =>
      o.setName("rank").setDescription("New rank").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("demote")
    .setDescription("Demote a pilot to a selected rank")
    .setDefaultMemberPermissions(admin)
    .addUserOption(o =>
      o.setName("member").setDescription("Pilot").setRequired(true)
    )
    .addRoleOption(o =>
      o.setName("rank").setDescription("New rank").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("roster")
    .setDescription("Display the pilot roster"),

  new SlashCommandBuilder()
    .setName("flight")
    .setDescription("Register a flight")
    .setDefaultMemberPermissions(admin)
    .addStringOption(o =>
      o.setName("pilot").setDescription("Pilot name").setRequired(true)
    )
    .addStringOption(o =>
      o.setName("route").setDescription("Flight route").setRequired(true)
    )
    .addStringOption(o =>
      o.setName("aircraft").setDescription("Aircraft").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("flights")
    .setDescription("Show recent flights"),

  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Issue a warning")
    .setDefaultMemberPermissions(admin)
    .addUserOption(o =>
      o.setName("member").setDescription("Member").setRequired(true)
    )
    .addStringOption(o =>
      o.setName("reason").setDescription("Reason").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View a member's warnings")
    .setDefaultMemberPermissions(admin)
    .addUserOption(o =>
      o.setName("member").setDescription("Member").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o =>
      o.setName("member").setDescription("Member").setRequired(true)
    )
    .addStringOption(o =>
      o.setName("reason").setDescription("Reason").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o =>
      o.setName("member").setDescription("Member").setRequired(true)
    )
    .addStringOption(o =>
      o.setName("reason").setDescription("Reason").setRequired(true)
    )
].map(command => command.toJSON());

// Rank assignment
async function assignRank(member, role) {
  if (rankIds.length === 0) {
    throw new Error("Configure RANK_ROLE_IDS in Railway first.");
  }

  if (!rankIds.includes(role.id)) {
    throw new Error("That role is not in the configured rank list.");
  }

  if (role.managed || role.position >= member.guild.members.me.roles.highest.position) {
    throw new Error("The bot cannot manage that role.");
  }

  const oldRanks = member.roles.cache.filter(
    r => rankIds.includes(r.id) && r.id !== role.id
  );

  if (oldRanks.size) {
    await member.roles.remove(oldRanks);
  }

  await member.roles.add(role);
}

// Register commands and start
client.once("ready", async () => {
  console.log(`${client.user.tag} is online!`);

  client.user.setPresence({
    activities: [{ name: "Lufthansa airline operations" }],
    status: "online"
  });

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );

    console.log("All Lufthansa GPT commands registered!");
  } catch (error) {
    console.error("Command registration failed:", error);
  }
});

// Command handler
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const name = interaction.commandName;

  try {
    if (name === "ping") {
      return interaction.reply("✈️ Lufthansa GPT is operational!");
    }

    if (name === "help") {
      const embed = new EmbedBuilder()
        .setColor(0x003399)
        .setTitle("✈️ Lufthansa GPT")
        .setDescription(
          "**Rank management**\n" +
          "`/rank` `/setrank` `/promote` `/demote`\n\n" +
          "**Pilot management**\n" +
          "`/roster`\n\n" +
          "**Flight management**\n" +
          "`/flight` `/flights`\n\n" +
          "**Moderation**\n" +
          "`/warn` `/warnings` `/kick` `/ban`\n\n" +
          "**General**\n" +
          "`/ping` `/help`"
        )
        .setFooter({ text: "Lufthansa GPT | Airline Management" });

      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }

    if (name === "rank") {
      const user = interaction.options.getUser("member");
      const member = await interaction.guild.members.fetch(user.id);

      const ranks = member.roles.cache.filter(
        r => rankIds.includes(r.id)
      );

      return interaction.reply(
        `✈️ **${user.username}**\nRank: ${
          ranks.map(r => r.name).join(", ") || "Unranked"
        }`
      );
    }

    if (["setrank", "promote", "demote"].includes(name)) {
      const user = interaction.options.getUser("member");
      const role = interaction.options.getRole("rank");

      if (user.id === interaction.user.id) {
        return interaction.reply({
          content: "You cannot change your own rank.",
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(user.id);
      await assignRank(member, role);

      return interaction.reply(
        `✈️ **${user.username}** has been assigned the rank **${role.name}**.`
      );
    }

    if (name === "roster") {
      await interaction.deferReply();

      const members = await interaction.guild.members.fetch();

      const pilots = members.filter(member =>
        !member.user.bot &&
        member.roles.cache.some(role => rankIds.includes(role.id))
      );

      const lines = pilots.map(member => {
        const rank = member.roles.cache.find(
          role => rankIds.includes(role.id)
        );

        return `• ${member.user.username} — **${rank.name}**`;
      });

      return interaction.editReply(
        lines.length
          ? `✈️ **Lufthansa Pilot Roster**\n${lines.slice(0, 40).join("\n")}`
          : "No ranked pilots found."
      );
    }

    if (name === "flight") {
      const pilot = interaction.options.getString("pilot");
      const route = interaction.options.getString("route");
      const aircraft = interaction.options.getString("aircraft");

      data.flights.push({
        pilot,
        route,
        aircraft,
        registeredBy: interaction.user.tag,
        date: new Date().toISOString()
      });

      saveData();

      return interaction.reply(
        `✈️ **Flight registered!**\n` +
        `Pilot: ${pilot}\nRoute: ${route}\nAircraft: ${aircraft}`
      );
    }

    if (name === "flights") {
      const recent = data.flights.slice(-15).reverse();

      return interaction.reply(
        recent.length
          ? "**✈️ Recent Flights**\n" +
            recent.map((f, i) =>
              `${i + 1}. ${f.pilot} | ${f.route} | ${f.aircraft}`
            ).join("\n")
          : "No flights registered yet."
      );
    }

    if (name === "warn") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason");

      data.warnings.push({
        userId: user.id,
        reason,
        moderator: interaction.user.tag,
        date: new Date().toISOString()
      });

      saveData();

      return interaction.reply(
        `⚠️ **${user.username}** received a warning.\nReason: ${reason}`
      );
    }

    if (name === "warnings") {
      const user = interaction.options.getUser("member");

      const list = data.warnings.filter(
        w => w.userId === user.id
      );

      return interaction.reply({
        content: list.length
          ? `**Warnings for ${user.username}**\n` +
            list.map((w, i) =>
              `${i + 1}. ${w.reason} — ${w.moderator}`
            ).join("\n")
          : `${user.username} has no recorded warnings.`,
        ephemeral: true
      });
    }

    if (name === "kick" || name === "ban") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason");

      if (
        user.id === interaction.user.id ||
        user.id === client.user.id
      ) {
        return interaction.reply({
          content: "You cannot target yourself or the bot.",
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(user.id);

      if (name === "kick") {
        await member.kick(reason);
      } else {
        await member.ban({ reason });
      }

      return interaction.reply(
        `🛡️ **${user.username}** was ${name === "kick" ? "kicked" : "banned"}.\nReason: ${reason}`
      );
    }

  } catch (error) {
    console.error(error);

    const message =
      "Command failed. Check permissions, role hierarchy and Railway logs.";

    if (interaction.deferred || interaction.replied) {
      return interaction.followUp({
        content: message,
        ephemeral: true
      }).catch(() => {});
    }

    return interaction.reply({
      content: message,
      ephemeral: true
    }).catch(() => {});
  }
});

client.login(TOKEN);
  
