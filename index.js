
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  MessageFlags,
  Events
} = require("discord.js");

// ENVIRONMENT VARIABLES
const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error(
    "Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID in Railway Variables."
  );
}

// DISCORD CLIENT
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ALL DEPARTMENTS AND ROLES
const departments = [
  {
    name: "Executive Leadership",
    roles: [
      "👑 Owner",
      "🏢 President",
      "📋 Vice President",
      "💼 Chief Executive Officer (CEO)",
      "⚙️ Chief Operating Officer (COO)",
      "📊 Chief Financial Officer (CFO)"
    ]
  },
  {
    name: "Moderation & Administration",
    roles: [
      "🛡️ Head Administrator",
      "Senior Administrator",
      "Administrator",
      "Head Moderator",
      "Senior Moderator",
      "Moderator",
      "Junior Moderator",
      "Trial Moderator"
    ]
  },
  {
    name: "Flight Operations",
    roles: [
      "🛫 Director of Flight Operations",
      "Deputy Director of Flight Operations",
      "Chief Pilot",
      "Flight Operations Manager",
      "Senior Captain",
      "Captain",
      "First Officer",
      "Junior First Officer",
      "Trainee Pilot",
      "Student Pilot"
    ]
  },
  {
    name: "Pilot Ranks",
    roles: [
      "✈️ Senior Pilot",
      "Experienced Pilot",
      "Certified Pilot",
      "Registered Pilot",
      "Junior Pilot",
      "Trainee Pilot",
      "Student Pilot"
    ]
  },
  {
    name: "Air Traffic Control (ATC)",
    roles: [
      "🎧 ATC Director",
      "Deputy ATC Director",
      "Chief Controller",
      "ATC Manager",
      "Senior Controller",
      "Air Traffic Controller",
      "Junior Controller",
      "ATC Trainee"
    ]
  },
  {
    name: "Cabin Crew",
    roles: [
      "🛎️ Cabin Crew Director",
      "Deputy Cabin Crew Director",
      "Chief Purser",
      "Cabin Crew Manager",
      "Senior Cabin Crew",
      "Cabin Crew",
      "Junior Cabin Crew",
      "Cabin Crew Trainee"
    ]
  },
  {
    name: "Aircraft Maintenance",
    roles: [
      "🔧 Maintenance Director",
      "Deputy Maintenance Director",
      "Chief Engineer",
      "Maintenance Manager",
      "Senior Engineer",
      "Aircraft Engineer",
      "Maintenance Technician",
      "Maintenance Trainee"
    ]
  },
  {
    name: "Ground Crew",
    roles: [
      "🦺 Ground Operations Director",
      "Deputy Ground Operations Director",
      "Chief Ground Crew",
      "Ground Crew Manager",
      "Senior Ground Crew",
      "Ground Crew Officer",
      "Junior Ground Crew",
      "Ground Crew Trainee"
    ]
  },
  {
    name: "Airport Operations",
    roles: [
      "🏢 Airport Operations Director",
      "Deputy Airport Operations Director",
      "Operations Chief",
      "Operations Manager",
      "Senior Operations Officer",
      "Airport Operations Officer",
      "Junior Operations Officer",
      "Operations Trainee"
    ]
  },
  {
    name: "Cargo and Logistics",
    roles: [
      "📦 Cargo Director",
      "Deputy Cargo Director",
      "Chief Cargo Officer",
      "Cargo Manager",
      "Senior Cargo Officer",
      "Cargo Officer",
      "Junior Cargo Officer",
      "Cargo Trainee"
    ]
  },
  {
    name: "Airport Security",
    roles: [
      "🛡️ Security Director",
      "Deputy Security Director",
      "Chief Security Officer",
      "Security Manager",
      "Senior Security Officer",
      "Security Officer",
      "Junior Security Officer",
      "Security Trainee"
    ]
  },
  {
    name: "Aviation Media",
    roles: [
      "🎥 Media Director",
      "Deputy Media Director",
      "Chief Media Officer",
      "Media Manager",
      "Senior Media Officer",
      "Media Officer",
      "Junior Media Officer",
      "Media Trainee"
    ]
  },
  {
    name: "Planespotters",
    roles: [
      "📸 Planespotting Director",
      "Deputy Planespotting Director",
      "Chief Planespotter",
      "Planespotting Manager",
      "Senior Planespotter",
      "Planespotter",
      "Junior Planespotter",
      "Planespotter Trainee"
    ]
  },
  {
    name: "Passenger Services",
    roles: [
      "🧳 Passenger Services Director",
      "Deputy Passenger Services Director",
      "Chief Passenger Services Officer",
      "Passenger Services Manager",
      "Senior Passenger Services Officer",
      "Passenger Services Officer",
      "Junior Passenger Services Officer",
      "Passenger Services Trainee"
    ]
  },
  {
    name: "Emergency Services",
    roles: [
      "🚨 Emergency Services Director",
      "Deputy Emergency Services Director",
      "Chief Emergency Officer",
      "Emergency Services Manager",
      "Senior Emergency Officer",
      "Emergency Services Officer",
      "Junior Emergency Officer",
      "Emergency Services Trainee"
    ]
  },
  {
    name: "Passenger Ranks",
    roles: [
      "🧳 VIP Passenger",
      "Business Class Passenger",
      "Economy Class Passenger",
      "Frequent Flyer",
      "Registered Passenger",
      "Passenger"
    ]
  }
];

// SLASH COMMAND
const command = new SlashCommandBuilder()
  .setName("bulkroles")
  .setDescription("Lufthansa GPT role management")
  .setDefaultMemberPermissions(
    PermissionFlagsBits.Administrator
  )
  .addSubcommand(sub =>
    sub
      .setName("preview")
      .setDescription("Preview all Lufthansa roles")
  )
  .addSubcommand(sub =>
    sub
      .setName("create")
      .setDescription("Create all Lufthansa roles")
      .addBooleanOption(option =>
        option
          .setName("confirm")
          .setDescription("Confirm role creation")
          .setRequired(true)
      )
  );

// REGISTER COMMAND
async function registerCommands() {
  const rest = new REST({ version: "10" })
    .setToken(DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: [command.toJSON()] }
  );

  console.log("Commands registered!");
}

// BOT READY
client.once(Events.ClientReady, async readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}`);

  try {
    await registerCommands();
  } catch (error) {
    console.error("COMMAND REGISTRATION ERROR:", error);
  }
});

// INTERACTIONS
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "bulkroles") return;

  if (!interaction.memberPermissions?.has(
    PermissionFlagsBits.Administrator
  )) {
    return interaction.reply({
      content: "You need Administrator permission to use this command.",
      flags: MessageFlags.Ephemeral
    });
  }

  const action = interaction.options.getSubcommand();

  // PREVIEW
  if (action === "preview") {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    for (const department of departments) {
      const content =
        `**${department.name}**\n` +
        department.roles.map(role => `• ${role}`).join("\n");

      await interaction.followUp({
        content,
        flags: MessageFlags.Ephemeral
      });
    }

    return interaction.editReply(
      "✅ Lufthansa GPT role preview completed."
    );
  }

  // CREATE ROLES
  if (action === "create") {
    const confirm = interaction.options.getBoolean("confirm");

    if (!confirm) {
      return interaction.reply({
        content: "Role creation cancelled.",
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    let created = 0;
    let skipped = 0;

    try {
      // FETCH TEST SERVER
      const guild = await client.guilds.fetch(GUILD_ID);

      console.log(`Connected to server: ${guild.name}`);

      // CHECK BOT PERMISSIONS
      const botMember = await guild.members.fetchMe();

      if (!botMember.permissions.has(
        PermissionFlagsBits.ManageRoles
      )) {
        throw new Error(
          "The bot needs Manage Roles permission."
        );
      }

      // FETCH EXISTING ROLES
      const existingRoles = await guild.roles.fetch();

      const existingNames = new Set(
        existingRoles.map(role => role.name)
      );

      // CREATE EACH DEPARTMENT
      for (const department of departments) {
        const separatorName =
          `━━━━ ${department.name} ━━━━`;

        if (!existingNames.has(separatorName)) {
          await guild.roles.create({
            name: separatorName,
            permissions: [],
            reason: "Lufthansa GPT department separator"
          });

          existingNames.add(separatorName);
          created++;
        } else {
          skipped++;
        }

        // CREATE DEPARTMENT ROLES
        for (const name of department.roles) {
          if (existingNames.has(name)) {
            skipped++;
            continue;
          }

          await guild.roles.create({
            name: name,
            permissions: [],
            reason: "Lufthansa GPT bulk role creation"
          });

          existingNames.add(name);
          created++;
        }
      }

      await interaction.editReply(
        `✅ **ROLE CREATION COMPLETED!**\n\n` +
        `Created: ${created}\n` +
        `Already existed: ${skipped}\n` +
        `Departments: ${departments.length}\n\n` +
        `All new roles have no permissions by default.`
      );

      console.log(
        `Role setup completed. Created: ${created}, Skipped: ${skipped}`
      );

    } catch (error) {
      console.error("ROLE CREATION ERROR:", error);

      await interaction.editReply(
        `⚠️ **ROLE CREATION FAILED**\n\n` +
        `Error: ${error.message}\n` +
        `Created before error: ${created}\n` +
        `Already existed: ${skipped}`
      );
    }
  }
});

// ERROR HANDLING
client.on("error", error => {
  console.error("DISCORD CLIENT ERROR:", error);
});

process.on("unhandledRejection", error => {
  console.error("UNHANDLED ERROR:", error);
});

// LOGIN
client.login(DISCORD_TOKEN);
