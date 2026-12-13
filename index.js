
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Missing DISCORD_TOKEN, CLIENT_ID or GUILD_ID.");
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ==========================================
// DEPARTMENTS AND COLORS
// ==========================================

const departments = [
  {
    name: "Executive Leadership",
    color: 0xE6B422,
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
    color: 0xD93636,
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
    color: 0x2878D0,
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
    color: 0x55B9E8,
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
    name: "Air Traffic Control",
    color: 0x9146C8,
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
    color: 0xE879B9,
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
    color: 0xE58A32,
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
    color: 0xD6B832,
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
    color: 0x28A99A,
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
    color: 0x95633F,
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
    color: 0x8B3030,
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
    color: 0xC34AB5,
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
    color: 0x45A85A,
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
    color: 0x36BFC5,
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
    color: 0xE85D35,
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
    color: 0x929292,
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

// ==========================================
// PERMISSION PRESETS
// ==========================================

const P = PermissionFlagsBits;

// Basic member permissions
const memberPermissions = [
  P.ViewChannel,
  P.SendMessages,
  P.ReadMessageHistory,
  P.EmbedLinks,
  P.AttachFiles,
  P.AddReactions,
  P.UseApplicationCommands
];

// Senior and regular staff permissions
const staffPermissions = [
  ...memberPermissions,
  P.CreatePublicThreads,
  P.SendMessagesInThreads,
  P.Connect,
  P.Speak,
  P.UseVAD
];

// Department Manager / Chief permissions
const moderatorPermissions = [
  ...memberPermissions,
  P.ManageMessages,
  P.PinMessages,
  P.ModerateMembers,
  P.ManageThreads,
  P.ViewAuditLog,
  P.CreatePublicThreads,
  P.KickMembers
];

// Department Director / Deputy Director permissions
const managerPermissions = [
  ...moderatorPermissions,
  P.ManageChannels,
  P.ManageEvents,
  P.CreateEvents,
  P.ManageNicknames,
  P.CreatePrivateThreads,
  P.BypassSlowmode
];

// Executive permissions
const executivePermissions = [
  ...managerPermissions,
  P.ManageGuild,
  P.ManageRoles,
  P.ManageWebhooks,
  P.BanMembers,
  P.ManageGuildExpressions
];

// ==========================================
// AUTOMATIC RANK PERMISSION SELECTION
// ==========================================

function getRankPermissions(roleName) {
  const name = roleName
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim();

  // OWNER: FULL ADMINISTRATOR
  if (name === "owner") {
    return [P.Administrator];
  }

  // EXECUTIVES
  if (
    name === "president" ||
    name === "vice president" ||
    name.includes("chief executive officer") ||
    name.includes("chief operating officer")
  ) {
    return executivePermissions;
  }

  // CFO: BASIC STAFF ACCESS
  if (name.includes("chief financial officer")) {
    return staffPermissions;
  }

  // DEPARTMENT DIRECTORS AND DEPUTIES
  if (name.includes("director")) {
    return managerPermissions;
  }

  // HEAD ADMINISTRATOR
  if (name.includes("head administrator")) {
    return [
      ...moderatorPermissions,
      P.BanMembers,
      P.ManageChannels
    ];
  }

  // OTHER ADMINISTRATORS
  if (name.includes("administrator")) {
    return [
      ...moderatorPermissions,
      P.BanMembers
    ];
  }

  // HEAD MODERATOR
  if (name.includes("head moderator")) {
    return [
      ...moderatorPermissions,
      P.BanMembers
    ];
  }

  // ALL OTHER MODERATORS
  if (name.includes("moderator")) {
    return moderatorPermissions;
  }

  // DEPARTMENT MANAGERS AND CHIEFS
  if (
    name.includes("manager") ||
    name.includes("chief")
  ) {
    return moderatorPermissions;
  }

  // TRAINEES AND PASSENGERS
  if (
    name.includes("trainee") ||
    name.includes("student") ||
    name.includes("passenger") ||
    name.includes("frequent flyer")
  ) {
    return memberPermissions;
  }

  // SENIOR AND REGULAR STAFF
  return staffPermissions;
}

// ==========================================
// SLASH COMMANDS
// ==========================================

const commands = [
  new SlashCommandBuilder()
    .setName("bulkroles")
    .setDescription("Manage Lufthansa PTFS roles.")
    .setDefaultMemberPermissions(P.Administrator)
    .addSubcommand(sub =>
      sub
        .setName("preview")
        .setDescription("Preview roles, colors and permissions.")
    )
    .addSubcommand(sub =>
      sub
        .setName("create")
        .setDescription("Create or update all roles.")
        .addBooleanOption(option =>
          option
            .setName("confirm")
            .setDescription("Confirm role setup.")
            .setRequired(true)
        )
    )
].map(command => command.toJSON());

// ==========================================
// REGISTER COMMANDS
// ==========================================

async function registerCommands() {
  const rest = new REST({ version: "10" })
    .setToken(DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );

  console.log("Commands registered!");
}

// ==========================================
// BOT READY
// ==========================================

client.once(Events.ClientReady, async readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}`);

  try {
    await registerCommands();
  } catch (error) {
    console.error("Command registration failed:", error);
  }
});

// ==========================================
// INTERACTION HANDLER
// ==========================================

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

if (
  ["promote", "demote", "setrank", "rank", "ranks"]
    .includes(interaction.commandName)
) {
  return handleRankCommand(interaction);
}

if (interaction.commandName !== "bulkroles") return;

  if (!interaction.memberPermissions?.has(P.Administrator)) {
    return interaction.reply({
      content: "You need Administrator permission to use this command.",
      ephemeral: true
    });
  }

  const subcommand = interaction.options.getSubcommand();

  // ========================================
  // PREVIEW
  // ========================================

  if (subcommand === "preview") {
    const uniqueRoles = new Map();

    for (const department of departments) {
      for (const roleName of department.roles) {
        if (!uniqueRoles.has(roleName)) {
          uniqueRoles.set(roleName, {
            name: roleName,
            department: department.name,
            color: department.color,
            permissions: getRankPermissions(roleName)
          });
        }
      }
    }

    const lines = [...uniqueRoles.values()].map(role => {
      const permissions = role.permissions.length
        ? role.permissions.map(permission => {
            const found = Object.entries(P)
              .find(([, value]) => value === permission);
            return found ? found[0] : "Permission";
          }).join(", ")
        : "No special permissions";

      return (
        `**${role.name}**\n` +
        `Department: ${role.department}\n` +
        `Color: #${role.color.toString(16).padStart(6, "0")}\n` +
        `Display separately: ON\n` +
        `Mentionable: ON\n` +
        `Permissions: ${permissions}`
      );
    });

    const chunks = [];
    let current = "";

    for (const line of lines) {
      if ((current + "\n\n" + line).length > 1800) {
        chunks.push(current);
        current = line;
      } else {
        current += current ? "\n\n" + line : line;
      }
    }

    if (current) chunks.push(current);

    await interaction.reply({
      content: `Preview: ${uniqueRoles.size} unique roles across ${departments.length} departments.`,
      ephemeral: true
    });

    for (const chunk of chunks) {
      await interaction.followUp({
        content: chunk,
        ephemeral: true
      });
    }

    return;
  }

  // ========================================
  // CREATE OR UPDATE ROLES
  // ========================================

  if (subcommand === "create") {
    const confirm = interaction.options.getBoolean("confirm");

    if (!confirm) {
      return interaction.reply({
        content: "Set confirm to True to continue.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const guild = await client.guilds.fetch(GUILD_ID);
      const botMember = await guild.members.fetchMe();

      if (!botMember.permissions.has(P.ManageRoles)) {
        return interaction.editReply(
          "I need Manage Roles permission."
        );
      }

      const existingRoles = await guild.roles.fetch();
      const uniqueRoles = new Map();

      for (const department of departments) {
        for (const roleName of department.roles) {
          if (!uniqueRoles.has(roleName)) {
            uniqueRoles.set(roleName, {
              name: roleName,
              color: department.color
            });
          }
        }
      }

      let created = 0;
      let updated = 0;
      const failed = [];

      for (const roleData of uniqueRoles.values()) {
        const existing = existingRoles.find(
          role => role.name === roleData.name
        );

        const permissions = getRankPermissions(roleData.name);

        try {
          if (existing) {
            if (
              existing.managed ||
              existing.id === guild.id ||
              existing.position >= botMember.roles.highest.position
            ) {
              failed.push(
                `${roleData.name} (move bot role higher)`
              );
              continue;
            }

            await existing.edit({
              color: roleData.color,
              permissions,
              hoist: true,
              mentionable: true,
              reason: "Lufthansa GPT automatic role setup"
            });

            updated++;
          } else {
            await guild.roles.create({
              name: roleData.name,
              color: roleData.color,
              permissions,
              hoist: true,
              mentionable: true,
              reason: "Lufthansa GPT automatic role setup"
            });

            created++;
          }
        } catch (error) {
          console.error(
            `Failed to configure ${roleData.name}:`,
            error
          );

          failed.push(roleData.name);
        }
      }

      let result =
        `**Lufthansa GPT role setup complete!**\n\n` +
        `Departments: ${departments.length}\n` +
        `Unique roles: ${uniqueRoles.size}\n` +
        `Created: ${created}\n` +
        `Updated: ${updated}\n` +
        `Failed: ${failed.length}`;

      if (failed.length) {
        result +=
          "\n\n**Roles needing attention:**\n" +
          failed.slice(0, 20).map(role => `• ${role}`).join("\n");
      }

      await interaction.editReply(result);

    } catch (error) {
      console.error("Role setup error:", error);

      await interaction.editReply(
        "Role setup failed. Check Railway deployment logs."
      );
    }
  }
});

// ==========================================
// LOGIN
// ==========================================

client.login(DISCORD_TOKEN);
