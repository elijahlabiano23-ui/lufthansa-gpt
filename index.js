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
