
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder
} = require("discord.js");

const fs = require("fs");
const path = require("path");

// ==========================================
// LUFTHANSA GPT - PTFS DISCORD MANAGEMENT BOT
// ==========================================

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error("Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration
  ]
});

const DATA_FILE = path.join(__dirname, "data.json");

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    }
  } catch (error) {
    console.error("Could not read data.json:", error);
  }

  return { warnings: {}, flights: [] };
}

const data = loadData();

function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ==========================================
// DEPARTMENTS AND ROLES
// ==========================================

const departments = {
  "Executive Leadership": {
    color: "#D4AF37",
    roles: [
      "👑 Owner",
      "🏢 President",
      "📋 Vice President",
      "💼 Chief Executive Officer (CEO)",
      "⚙️ Chief Operating Officer (COO)",
      "📊 Chief Financial Officer (CFO)"
    ]
  },

  "Moderation & Administration": {
    color: "#E74C3C",
    roles: [
      "Head Administrator",
      "Senior Administrator",
      "Administrator",
      "Head Moderator",
      "Senior Moderator",
      "Moderator",
      "Junior Moderator",
      "Trial Moderator"
    ]
  },

  "Flight Operations": {
    color: "#3498DB",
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

  "Pilot Ranks": {
    color: "#2980B9",
    roles: [
      "Senior Pilot",
      "Experienced Pilot",
      "Certified Pilot",
      "Registered Pilot",
      "New Pilot",
      "Pilot"
    ]
  },

  "Air Traffic Control": {
    color: "#1ABC9C",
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

  "Cabin Crew": {
    color: "#9B59B6",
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

  "Aircraft Maintenance": {
    color: "#95A5A6",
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

  "Ground Crew": {
    color: "#E67E22",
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

  "Airport Operations": {
    color: "#F1C40F",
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

  "Cargo and Logistics": {
    color: "#D35400",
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

  "Airport Security": {
    color: "#34495E",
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

  "Aviation Media": {
    color: "#E84393",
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

  "Planespotters": {
    color: "#16A085",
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

  "Passenger Services": {
    color: "#7D3C98",
    roles: [
      "🎫 Passenger Services Director",
      "Deputy Passenger Services Director",
      "Chief Passenger Services Officer",
      "Passenger Services Manager",
      "Senior Passenger Services Officer",
      "Passenger Services Officer",
      "Junior Passenger Services Officer",
      "Passenger Services Trainee"
    ]
  },

  "Emergency Services": {
    color: "#C0392B",
    roles: [
      "🚨 Emergency Services Director",
      "Deputy Emergency Services Director",
      "Chief Emergency Officer",
      "Emergency Services Manager",
      "Senior Emergency Officer",
      "Emergency Officer",
      "Junior Emergency Officer",
      "Emergency Services Trainee"
    ]
  },

  "Passenger Ranks": {
    color: "#2ECC71",
    roles: [
      "🌟 VIP Passenger",
      "Frequent Flyer",
      "Business Class Passenger",
      "Economy Class Passenger",
      "Registered Passenger",
      "New Passenger"
    ]
  }
};

const departmentNames = Object.keys(departments);

// ==========================================
// ROLE PERMISSION PRESETS
// ==========================================

const P = PermissionFlagsBits;

const memberPermissions = [
  P.ViewChannel,
  P.SendMessages,
  P.ReadMessageHistory,
  P.EmbedLinks,
  P.AttachFiles,
  P.AddReactions,
  P.UseApplicationCommands
];

const staffPermissions = [
  ...memberPermissions,
  P.CreatePublicThreads,
  P.SendMessagesInThreads
];

const moderatorPermissions = [
  ...staffPermissions,
  P.ManageMessages,
  P.PinMessages,
  P.ModerateMembers,
  P.ManageThreads,
  P.ViewAuditLog,
  P.KickMembers
];

const managerPermissions = [
  ...moderatorPermissions,
  P.ManageChannels,
  P.ManageEvents,
  P.ManageNicknames,
  P.CreatePrivateThreads
];

const executivePermissions = [
  ...managerPermissions,
  P.ManageGuild,
  P.ManageRoles,
  P.ManageWebhooks,
  P.BanMembers,
  P.ManageGuildExpressions
];

function getRolePermissions(roleName) {
  const name = roleName.toLowerCase();

  if (name.includes("owner")) {
    return [P.Administrator];
  }

  if (
    name.includes("president") ||
    name.includes("vice president") ||
    name.includes("chief executive") ||
    name.includes("(ceo)") ||
    name.includes("chief operating") ||
    name.includes("(coo)")
  ) {
    return executivePermissions;
  }

  if (name.includes("chief financial") || name.includes("(cfo)")) {
    return staffPermissions;
  }

  if (
    name.includes("director") ||
    name.includes("deputy director")
  ) {
    return managerPermissions;
  }

  if (
    name.includes("manager") ||
    name.includes("chief") ||
    name.includes("head administrator") ||
    name.includes("senior administrator") ||
    name.includes("administrator") ||
    name.includes("moderator")
  ) {
    return moderatorPermissions;
  }

  if (
    name.includes("senior") ||
    name.includes("captain") ||
    name.includes("officer") ||
    name.includes("engineer") ||
    name.includes("controller")
  ) {
    return staffPermissions;
  }

  return memberPermissions;
}

// ==========================================
// PERMISSION CHECKS
// ==========================================

function isExecutive(member) {
  return member.permissions.has(P.Administrator) ||
    member.roles.cache.some(role => {
      const name = role.name.toLowerCase();
      return (
        name.includes("owner") ||
        name.includes("president") ||
        name.includes("chief executive") ||
        name.includes("(ceo)") ||
        name.includes("chief operating") ||
        name.includes("(coo)")
      );
    });
}

function canManageRanks(member) {
  if (member.permissions.has(P.Administrator)) return true;

  return member.roles.cache.some(role => {
    const name = role.name.toLowerCase();

    return (
      name.includes("owner") ||
      name.includes("president") ||
      name.includes("director") ||
      name.includes("deputy director") ||
      name.includes("manager") ||
      name.includes("chief") ||
      name.includes("head administrator") ||
      name.includes("senior administrator") ||
      name.includes("administrator") ||
      name.includes("head moderator") ||
      name.includes("senior moderator")
    );
  });
}

function canModerate(member) {
  return member.permissions.has(P.Administrator) ||
    member.permissions.has(P.KickMembers) ||
    member.roles.cache.some(role =>
      /administrator|moderator/i.test(role.name)
    );
}

function botCanManageRoles(guild) {
  const botMember = guild.members.me;
  return botMember &&
    botMember.permissions.has(P.ManageRoles);
}

// ==========================================
// SLASH COMMANDS
// ==========================================

const commands = [

  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check whether Lufthansa GPT is online."),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all Lufthansa GPT commands."),

  new SlashCommandBuilder()
    .setName("bulkroles")
    .setDescription("Preview or create all department roles.")
    .addSubcommand(sub =>
      sub.setName("preview")
        .setDescription("Preview all department roles.")
    )
    .addSubcommand(sub =>
      sub.setName("create")
        .setDescription("Create or update all department roles.")
    ),

  new SlashCommandBuilder()
    .setName("rank")
    .setDescription("View a member's department rank.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to check.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("department")
        .setDescription("Department to check.")
        .addChoices(...departmentNames.map(name => ({
          name,
          value: name
        })))
    ),

  new SlashCommandBuilder()
    .setName("ranks")
    .setDescription("Show the rank hierarchy.")
    .addStringOption(option =>
      option.setName("department")
        .setDescription("Choose a department.")
        .addChoices(...departmentNames.map(name => ({
          name,
          value: name
        })))
    ),

  new SlashCommandBuilder()
    .setName("setrank")
    .setDescription("Assign a role to a member.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to update.")
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName("role")
        .setDescription("Role to assign.")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("promote")
    .setDescription("Promote a member to the next rank.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to promote.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("department")
        .setDescription("Department.")
        .setRequired(true)
        .addChoices(...departmentNames.map(name => ({
          name,
          value: name
        })))
    ),

  new SlashCommandBuilder()
    .setName("demote")
    .setDescription("Demote a member to the previous rank.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to demote.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("department")
        .setDescription("Department.")
        .setRequired(true)
        .addChoices(...departmentNames.map(name => ({
          name,
          value: name
        })))
    ),

  new SlashCommandBuilder()
    .setName("roster")
    .setDescription("Show members in a department.")
    .addStringOption(option =>
      option.setName("department")
        .setDescription("Department to view.")
        .setRequired(true)
        .addChoices(...departmentNames.map(name => ({
          name,
          value: name
        })))
    ),

  new SlashCommandBuilder()
    .setName("flight")
    .setDescription("Manage a PTFS flight.")
    .addSubcommand(sub =>
      sub.setName("add")
        .setDescription("Register a flight.")
        .addStringOption(o =>
          o.setName("callsign")
            .setDescription("Flight callsign.")
            .setRequired(true)
        )
        .addStringOption(o =>
          o.setName("route")
            .setDescription("Departure and arrival airports.")
            .setRequired(true)
        )
        .addStringOption(o =>
          o.setName("aircraft")
            .setDescription("Aircraft type.")
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName("cancel")
        .setDescription("Cancel a registered flight.")
        .addStringOption(o =>
          o.setName("callsign")
            .setDescription("Flight callsign.")
            .setRequired(true)
        )
    ),

  new SlashCommandBuilder()
    .setName("flights")
    .setDescription("View registered PTFS flights."),

  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Issue a warning to a member.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to warn.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason")
        .setDescription("Reason for warning.")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View a member's warnings.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to check.")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to kick.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason")
        .setDescription("Reason for kick.")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from the server.")
    .addUserOption(option =>
      option.setName("user")
        .setDescription("Member to ban.")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName("reason")
        .setDescription("Reason for ban.")
        .setRequired(true)
    )

].map(command => command.toJSON());

// ==========================================
// REGISTER COMMANDS
// ==========================================

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );

  console.log(`Registered ${commands.length} slash commands.`);
}

// ==========================================
// ROLE CREATION
// ==========================================

async function createDepartmentRoles(guild) {
  if (!botCanManageRoles(guild)) {
    throw new Error("The bot needs Manage Roles permission.");
  }

  const botHighestRole = guild.members.me.roles.highest;

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const [department, config] of Object.entries(departments)) {
    for (const roleName of config.roles) {
      let role = guild.roles.cache.find(r => r.name === roleName);

      const permissions = getRolePermissions(roleName);

      if (!role) {
        role = await guild.roles.create({
          name: roleName,
          color: config.color,
          permissions,
          reason: "Lufthansa GPT department role setup"
        });

        created++;
      } else {
        if (role.position >= botHighestRole.position) {
          skipped++;
          continue;
        }

        await role.edit({
          color: config.color,
          permissions,
          reason: "Lufthansa GPT role update"
        });

        updated++;
      }
    }
  }

  return { created, updated, skipped };
}

// ==========================================
// RANK HELPERS
// ==========================================

function getDepartmentRoles(member, department) {
  const config = departments[department];
  if (!config) return [];

  return config.roles.filter(roleName =>
    member.roles.cache.some(role => role.name === roleName)
  );
}

async function changeRank(interaction, target, department, direction) {
  if (!canManageRanks(interaction.member)) {
    return interaction.reply({
      content: "You do not have permission to manage ranks.",
      ephemeral: true
    });
  }

  if (target.id === interaction.user.id) {
    return interaction.reply({
      content: "You cannot change your own rank.",
      ephemeral: true
    });
  }

  if (target.id === interaction.guild.ownerId) {
    return interaction.reply({
      content: "The server owner's rank cannot be changed here.",
      ephemeral: true
    });
  }

  if (!botCanManageRoles(interaction.guild)) {
    return interaction.reply({
      content: "I need the Manage Roles permission.",
      ephemeral: true
    });
  }

  const config = departments[department];
  const currentRoles = getDepartmentRoles(target, department);

  let currentIndex = -1;

  if (currentRoles.length > 0) {
    currentIndex = config.roles.indexOf(currentRoles[0]);
  }

  let nextIndex;

  if (direction === "promote") {
    nextIndex = currentIndex <= 0 ? 0 : currentIndex - 1;
  } else {
    nextIndex = currentIndex < 0
      ? config.roles.length - 1
      : currentIndex + 1;
  }

  if (nextIndex < 0 || nextIndex >= config.roles.length) {
    return interaction.reply({
      content: "That member is already at the end of this rank hierarchy.",
      ephemeral: true
    });
  }

  const nextRoleName = config.roles[nextIndex];
  const nextRole = interaction.guild.roles.cache.find(
    role => role.name === nextRoleName
  );

  if (!nextRole) {
    return interaction.reply({
      content: `The role **${nextRoleName}** does not exist. Run /bulkroles create first.`,
      ephemeral: true
    });
  }

  const botHighest = interaction.guild.members.me.roles.highest;

  if (nextRole.position >= botHighest.position) {
    return interaction.reply({
      content: "I cannot manage that role. Move my bot role above the department roles.",
      ephemeral: true
    });
  }

  for (const roleName of config.roles) {
    const oldRole = interaction.guild.roles.cache.find(
      role => role.name === roleName
    );

    if (
      oldRole &&
      target.roles.cache.has(oldRole.id) &&
      oldRole.id !== nextRole.id
    ) {
      if (oldRole.position >= botHighest.position) {
        return interaction.reply({
          content: `I cannot remove ${oldRole.name}. Move my bot role above it.`,
          ephemeral: true
        });
      }

      await target.roles.remove(oldRole);
    }
  }

  await target.roles.add(nextRole);

  const logChannel = interaction.guild.channels.cache.find(
    channel => channel.name === "rank-lo
