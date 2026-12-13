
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

const P = PermissionFlagsBits;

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
  P.SendMessagesInThreads,
  P.Connect,
  P.Speak,
  P.UseVAD
];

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

const managerPermissions = [
  ...moderatorPermissions,
  P.ManageChannels,
  P.ManageEvents,
  P.CreateEvents,
  P.ManageNicknames,
  P.CreatePrivateThreads,
  P.BypassSlowmode
];

const executivePermissions = [
  ...managerPermissions,
  P.ManageGuild,
  P.ManageRoles,
  P.ManageWebhooks,
  P.BanMembers,
  P.ManageGuildExpressions
];

// ==========================================
// AUTOMATIC RANK PERMISSIONS
// ==========================================

function getRankPermissions(roleName) {
  const name = roleName
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim();

  if (name === "owner") {
    return [P.Administrator];
  }

  if (
    name === "president" ||
    name === "vice president" ||
    name.includes("chief executive officer") ||
    name.includes("chief operating officer")
  ) {
    return executivePermissions;
  }

  if (name.includes("chief financial officer")) {
    return staffPermissions;
  }

  if (name.includes("director")) {
    return managerPermissions;
  }

  if (name.includes("head administrator")) {
    return [...moderatorPermissions, P.BanMembers, P.ManageChannels];
  }

  if (name.includes("administrator")) {
    return [...moderatorPermissions, P.BanMembers];
  }

  if (name.includes("head moderator")) {
    return [...moderatorPermissions, P.BanMembers];
  }

  if (name.includes("moderator")) {
    return moderatorPermissions;
  }

  if (name.includes("manager") || name.includes("chief")) {
    return moderatorPermissions;
  }

  if (
    name.includes("trainee") ||
    name.includes("student") ||
    name.includes("passenger") ||
    name.includes("frequent flyer")
  ) {
    return memberPermissions;
  }

  return staffPermissions;
}

// ==========================================
// RANK SYSTEM HELPERS
// ==========================================

function normalizeRoleName(name) {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

const executiveRoles = [
  "👑 Owner",
  "🏢 President",
  "📋 Vice President",
  "💼 Chief Executive Officer (CEO)",
  "⚙️ Chief Operating Officer (COO)",
  "📊 Chief Financial Officer (CFO)"
];

function isExecutive(member) {
  return member.roles.cache.some(role =>
    executiveRoles.some(name =>
      normalizeRoleName(name) === normalizeRoleName(role.name)
    )
  );
}

function getDepartmentRank(member, department) {
  return department.roles.findIndex(name =>
    member.roles.cache.some(role =>
      normalizeRoleName(role.name) === normalizeRoleName(name)
    )
  );
}

function canManageDepartment(member, department) {
  if (
    isExecutive(member) &&
    department.name !== "Executive Leadership"
  ) {
    return -1;
  }

  return getDepartmentRank(member, department);
}

async function sendRankLog(guild, message) {
  try {
    const channels = await guild.channels.fetch();

    const logChannel = channels.find(
      channel =>
        channel &&
        channel.name === "rank-logs" &&
        channel.isTextBased()
    );

    if (!logChannel) return false;

    await logChannel.send(message);
    return true;
  } catch (error) {
    console.error("Rank log error:", error);
    return false;
  }
}

// ==========================================
// RANK COMMAND HANDLER
// ==========================================

async function handleRankCommand(interaction) {
  const command = interaction.commandName;

  const departmentName =
    interaction.options.getString("department");

  const department = departments.find(
    d => d.name === departmentName
  );

  if (!department) {
    return interaction.reply({
      content: "Department not found.",
      ephemeral: true
    });
  }

  // SHOW DEPARTMENT HIERARCHY

  if (command === "ranks") {
    const hierarchy = department.roles
      .map((role, index) => `**${index + 1}.** ${role}`)
      .join("\n");

    return interaction.reply({
      content:
        `✈️ **${department.name} Rank Hierarchy**\n\n${hierarchy}`,
      ephemeral: true
    });
  }

  const targetUser = interaction.options.getUser("member");

  const target = await interaction.guild.members.fetch(
    targetUser.id
  );

  // CHECK MEMBER RANK

  if (command === "rank") {
    const index = getDepartmentRank(target, department);

    return interaction.reply({
      content: index === -1
        ? `${target.user.tag} has no rank in ${department.name}.`
        : `**${target.user.tag}**\nDepartment: ${department.name}\nRank: ${department.roles[index]}`,
      ephemeral: true
    });
  }

  // CHECK AUTHORITY

  const actor = await interaction.guild.members.fetch(
    interaction.user.id
  );

  const actorRank = canManageDepartment(actor, department);

  if (actorRank === -1 && !isExecutive(actor)) {
    return interaction.reply({
      content: "You do not have permission to manage this department.",
      ephemeral: true
    });
  }

  if (actorRank === -1 && isExecutive(actor) &&
      department.name === "Executive Leadership") {
    return interaction.reply({
      content: "You cannot manage Executive Leadership using this command.",
      ephemeral: true
    });
  }

  if (actorRank === -1 && isExecutive(actor)) {
    // Executive authority in other departments.
  } else if (actorRank === -1) {
    return interaction.reply({
      content: "You do not have permission to manage this department.",
      ephemeral: true
    });
  }

  if (actorRank === -1 && department.name === "Executive Leadership") {
    return interaction.reply({
      content: "Executive rank changes are restricted.",
      ephemeral: true
    });
  }

  if (actorRank === -1 && !isExecutive(actor)) {
    return interaction.reply({
      content: "You do not have permission.",
      ephemeral: true
    });
  }

  const targetRank = getDepartmentRank(target, department);

  let newRankIndex;

  if (command === "promote") {
    if (targetRank === -1) {
      return interaction.reply({
        content: "This member does not have a rank in this department.",
        ephemeral: true
      });
    }

    newRankIndex = targetRank - 1;
  }

  if (command === "demote") {
    if (targetRank === -1) {
      return interaction.reply({
        content: "This member does not have a rank in this department.",
        ephemeral: true
      });
    }

    newRankIndex = targetRank + 1;
  }

  if (command === "setrank") {
    const requestedRank = interaction.options.getString("rank");

    newRankIndex = department.roles.findIndex(
      role =>
        normalizeRoleName(role) ===
        normalizeRoleName(requestedRank)
    );

    if (newRankIndex === -1) {
      return interaction.reply({
        content: "That rank does not exist in this department. Use /ranks to see the available ranks.",
        ephemeral: true
      });
    }
  }

  if (
    department.name === "Executive Leadership" &&
    newRankIndex === 0
  ) {
    return interaction.reply({
      content: "The Owner rank cannot be assigned using this command.",
      ephemeral: true
    });
  }

  if (newRankIndex < 0 || newRankIndex >= department.roles.length) {
    return interaction.reply({
      content: "This member is already at the highest or lowest rank.",
      ephemeral: true
    });
  }

  if (target.id === actor.id) {
    return interaction.reply({
      content: "You cannot change your own rank.",
      ephemeral: true
    });
  }

  const isExecutiveActor = isExecutive(actor);

  if (!isExecutiveActor) {
    if (newRankIndex <= actorRank) {
      return interaction.reply({
        content: "You cannot assign a rank equal to or higher than your own.",
        ephemeral: true
      });
    }

    if (targetRank !== -1 && targetRank <= actorRank) {
      return interaction.reply({
        content: "You cannot change the rank of someone equal to or above your rank.",
        ephemeral: true
      });
    }
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const guild = interaction.guild;
    const botMember = await guild.members.fetchMe();

    if (!botMember.permissions.has(P.ManageRoles)) {
      return interaction.editReply(
        "I need the Manage Roles permission."
      );
    }

    if (
      target.roles.highest.position >=
      botMember.roles.highest.position
    ) {
      return interaction.editReply(
        "I cannot manage this member because their highest role is above or equal to my bot role."
      );
    }

    const allRoles = await guild.roles.fetch();

    const departmentRoleNames = department.roles.map(
      normalizeRoleName
    );

    const oldDepartmentRoles = target.roles.cache.filter(role =>
      departmentRoleNames.includes(normalizeRoleName(role.name))
    );

    for (const role of oldDepartmentRoles.values()) {
      if (
        role.position >= botMember.roles.highest.position
      ) {
        return interaction.editReply(
          `I cannot manage the role ${role.name}. Move my bot role higher.`
        );
      }
    }

    const newRoleName = department.roles[newRankIndex];

    const newRole = allRoles.find(
      role =>
        normalizeRoleName(role.name) ===
        normalizeRoleName(newRoleName)
    );

    if (!newRole) {
      return interaction.editReply(
        `The role **${newRoleName}** does not exist. Use /bulkroles create first.`
      );
    }

    if (newRole.position >= botMember.roles.highest.position) {
      return interaction.editReply(
        "Move the Lufthansa GPT bot role above the rank roles it needs to manage."
      );
    }

    // REMOVE OLD DEPARTMENT RANKS

    if (oldDepartmentRoles.size > 0) {
      await target.roles.remove(
        oldDepartmentRoles,
        "Lufthansa GPT rank change"
      );
    }

    // GIVE NEW RANK

    await target.roles.add(
      newRole,
      "Lufthansa GPT rank change"
    );

    const oldName = targetRank === -1
      ? "No previous department rank"
      : department.roles[targetRank];

    const newName = department.roles[newRankIndex];

    const logMessage =
      `✈️ **LUFTHANSA RANK CHANGE**\n\n` +
      `**Member:** ${target.user.tag}\n` +
      `**Department:** ${department.name}\n` +
      `**Previous rank:** ${oldName}\n` +
      `**New rank:** ${newName}\n` +
      `**Changed by:** ${actor.user.tag}\n` +
      `**Action:** ${command.toUpperCase()}`;

    const logged = await sendRankLog(guild, logMessage);

    await interaction.editReply(
      `✅ **Rank successfully updated!**\n\n` +
      `**Member:** ${target.user.tag}\n` +
      `**Department:** ${department.name}\n` +
      `**New rank:** ${newName}\n\n` +
      (logged
        ? "Recorded in #rank-logs."
        : "⚠️ Rank changed, but #rank-logs could not be reached.")
    );

  } catch (error) {
    console.error("Rank system error:", error);

    await interaction.editReply(
      "Rank update failed. Check Railway logs, bot permissions and role hierarchy."
    );
  }
}

// ==========================================
// SLASH COMMANDS
// ==========================================

const commands = [
  // ORIGINAL ROLE MAKER COMMAND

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
    ),

  // RANK SYSTEM COMMANDS

  new SlashCommandBuilder()
    .setName("promote")
    .setDescription("Promote a member in a department.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to promote")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Department")
        .setRequired(true)
        .addChoices(
          ...departments.map(d => ({
            name: d.name,
            value: d.name
          }))
        )
    ),

  new SlashCommandBuilder()
    .setName("demote")
    .setDescription("Demote a member in a department.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to demote")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Department")
        .setRequired(true)
        .addChoices(
          ...departments.map(d => ({
            name: d.name,
            value: d.name
          }))
        )
    ),

  new SlashCommandBuilder()
    .setName("setrank")
    .setDescription("Assign a specific department rank.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Department")
        .setRequired(true)
        .addChoices(
          ...departments.map(d => ({
            name: d.name,
            value: d.name
          }))
        )
    )
    .addStringOption(o =>
      o.setName("rank")
        .setDescription("Exact role name")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Check a member's department rank.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Department")
        .setRequired(true)
        .addChoices(
          ...departments.map(d => ({
            name: d.name,
            value: d.name
          }))
        )
    ),

  new SlashComm
