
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
const P = PermissionFlagsBits;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Missing DISCORD_TOKEN, CLIENT_ID or GUILD_ID.");
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ==========================================
// DEPARTMENTS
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
// ROLE NAME HELPER
// ==========================================

function normalize(name) {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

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
// AUTOMATIC ROLE PERMISSIONS
// ==========================================

function getRankPermissions(roleName) {
  const name = normalize(roleName);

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
    return [
      ...moderatorPermissions,
      P.BanMembers,
      P.ManageChannels
    ];
  }

  if (name.includes("administrator")) {
    return [
      ...moderatorPermissions,
      P.BanMembers
    ];
  }

  if (name.includes("head moderator")) {
    return [
      ...moderatorPermissions,
      P.BanMembers
    ];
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
// RANK SYSTEM
// ==========================================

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
      normalize(name) === normalize(role.name)
    )
  );
}

function getDepartmentRoles(member, department) {
  const names = department.roles.map(normalize);

  return member.roles.cache.filter(role =>
    names.includes(normalize(role.name))
  );
}

function getDepartmentRank(member, department) {
  const heldRoles = getDepartmentRoles(member, department);

  for (let i = 0; i < department.roles.length; i++) {
    const wanted = normalize(department.roles[i]);

    if (
      heldRoles.some(role => normalize(role.name) === wanted)
    ) {
      return i;
    }
  }

  return -1;
}

function isDepartmentManager(member, department, rank) {
  if (rank < 0) return false;

  const name = normalize(department.roles[rank]);

  if (
    name.includes("director") ||
    name.includes("deputy") ||
    name.includes("chief") ||
    name.includes("manager")
  ) {
    return true;
  }

  if (
    department.name === "Moderation & Administration" &&
    (
      name.includes("administrator") ||
      name.includes("head moderator")
    )
  ) {
    return true;
  }

  return false;
}

function getAuthority(member, department) {
  if (isExecutive(member)) {
    return {
      allowed: department.name !== "Executive Leadership",
      executive: true,
      rank: -1
    };
  }

  const rank = getDepartmentRank(member, department);

  return {
    allowed: isDepartmentManager(member, department, rank),
    executive: false,
    rank
  };
}

// ==========================================
// RANK LOGS
// ==========================================

async function sendRankLog(guild, message) {
  try {
    const channels = await guild.channels.fetch();

    const channel = channels.find(
      c => c && c.name === "rank-logs" && c.isTextBased()
    );

    if (!channel) return false;

    await channel.send({ content: message });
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
  const departmentName = interaction.options.getString("department");

  const department = departments.find(
    d => d.name === departmentName
  );

  if (!department) {
    return interaction.reply({
      content: "Department not found.",
      ephemeral: true
    });
  }

  // SHOW RANK HIERARCHY

  if (command === "ranks") {
    const list = department.roles
      .map((role, i) => `**${i + 1}.** ${role}`)
      .join("\n");

    return interaction.reply({
      content: `✈️ **${department.name} Ranks**\n\n${list}`,
      ephemeral: true
    });
  }

  const user = interaction.options.getUser("member");
  const target = await interaction.guild.members.fetch(user.id);

  // CHECK A MEMBER'S RANK

  if (command === "rank") {
    const index = getDepartmentRank(target, department);

    return interaction.reply({
      content: index === -1
        ? `${target.user.tag} has no rank in ${department.name}.`
        : `**Member:** ${target.user.tag}\n**Department:** ${department.name}\n**Rank:** ${department.roles[index]}`,
      ephemeral: true
    });
  }

  // CHECK AUTHORITY

  const actor = await interaction.guild.members.fetch(interaction.user.id);

  if (actor.id === target.id) {
    return interaction.reply({
      content: "You cannot change your own rank.",
      ephemeral: true
    });
  }

  const authority = getAuthority(actor, department);

  if (!authority.allowed) {
    return interaction.reply({
      content: "You must be a department Director, Deputy Director, Chief, or Manager to manage ranks here. Executives can manage all non-executive departments.",
      ephemeral: true
    });
  }

  if (isExecutive(target) && !authority.executive) {
    return interaction.reply({
      content: "You cannot change an executive's rank.",
      ephemeral: true
    });
  }

  const oldIndex = getDepartmentRank(target, department);
  let newIndex = -1;

  if (command === "promote") {
    if (oldIndex === -1) {
      return interaction.reply({
        content: "This member has no rank in this department. Use /setrank first.",
        ephemeral: true
      });
    }

    newIndex = oldIndex - 1;
  }

  if (command === "demote") {
    if (oldIndex === -1) {
      return interaction.reply({
        content: "This member has no rank in this department.",
        ephemeral: true
      });
    }

    newIndex = oldIndex + 1;
  }

  if (command === "setrank") {
    const wanted = interaction.options.getString("rank");

    newIndex = department.roles.findIndex(
      role => normalize(role) === normalize(wanted)
    );

    if (newIndex === -1) {
      return interaction.reply({
        content: "That rank does not exist. Use /ranks to view the correct rank names.",
        ephemeral: true
      });
    }
  }

  if (newIndex < 0 || newIndex >= department.roles.length) {
    return interaction.reply({
      content: "This member is already at the highest or lowest rank.",
      ephemeral: true
    });
  }

  // OWNER CANNOT BE ASSIGNED THROUGH THIS SYSTEM

  if (
    department.name === "Executive Leadership" &&
    newIndex === 0
  ) {
    return interaction.reply({
      content: "The Owner role cannot be assigned through rank commands.",
      ephemeral: true
    });
  }

  // MANAGERS CAN ONLY CONTROL LOWER RANKS

  if (!authority.executive) {
    if (newIndex <= authority.rank) {
      return interaction.reply({
        content: "You cannot assign a rank equal to or higher than your own.",
        ephemeral: true
      });
    }

    if (oldIndex !== -1 && oldIndex <= authority.rank) {
      return interaction.reply({
        content: "You cannot change someone equal to or above your own rank.",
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
        "Lufthansa GPT needs Manage Roles permission."
      );
    }

    if (
      target.roles.highest.position >=
      botMember.roles.highest.position
    ) {
      return interaction.editReply(
        "Move the bot role above the target member's highest role."
      );
    }

    const allRoles = await guild.roles.fetch();
    const oldRoles = getDepartmentRoles(target, department);

    for (const role of oldRoles.values()) {
      if (role.position >= botMember.roles.highest.position) {
        return interaction.editReply(
          `I cannot manage ${role.name}. Move the bot role higher.`
        );
      }
    }

    const newRoleName = department.roles[newIndex];

    const newRole = allRoles.find(
      role => normalize(role.name) === normalize(newRoleName)
    );

    if (!newRole) {
      return interaction.editReply(
        `The role **${newRoleName}** does not exist. Run /bulkroles create first.`
      );
    }

    if (newRole.position >= botMember.roles.highest.position) {
      return interaction.editReply(
        "Move the bot role above the role it needs to assign."
      );
    }

    if (oldRoles.size > 0) {
      await target.roles.remove(
        [...oldRoles.keys()],
        "Lufthansa GPT rank change"
      );
    }

    await target.roles.add(
      newRole,
      "Lufthansa GPT rank change"
    );

    const oldName = oldIndex === -1
      ? "No previous department rank"
      : department.roles[oldIndex];

    const newName = department.roles[newIndex];

    const log =
      `✈️ **LUFTHANSA RANK CHANGE**\n\n` +
      `**Member:** ${target.user.tag}\n` +
      `**Department:** ${department.name}\n` +
      `**Previous rank:** ${oldName}\n` +
      `**New rank:** ${newName}\n` +
      `**Changed by:** ${actor.user.tag}\n` +
      `**Action:** ${command.toUpperCase()}`;

    const logged = await sendRankLog(guild, log);

    return interaction.editReply(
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

    return interaction.editReply(
      "Rank update failed. Check Railway logs, bot permissions and role hierarchy."
    );
  }
}

// ==========================================
// SLASH COMMANDS
// ==========================================

const departmentChoices = departments.map(d => ({
  name: d.name,
  value: d.name
}));

const commands = [
  new SlashCommandBuilder()
    .setName("bulkroles")
    .setDescription("Manage Lufthansa PTFS roles.")
    .setDefaultMemberPermissions(P.Administrator)
    .addSubcommand(sub =>
      sub.setName("preview")
        .setDescription("Preview roles, colors and permissions.")
    )
    .addSubcommand(sub =>
      sub.setName("create")
        .setDescription("Create or update all roles.")
        .addBooleanOption(option =>
          option.setName("confirm")
            .setDescription("Confirm role setup.")
            .setRequired(true)
        )
    ),

  new SlashCommandBuilder()
    .setName("promote")
    .setDescription("Promote a member.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to promote.")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Choose a department.")
        .setRequired(true)
        .addChoices(...departmentChoices)
    ),

  new SlashCommandBuilder()
    .setName("demote")
    .setDescription("Demote a member.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to demote.")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Choose a department.")
        .setRequired(true)
        .addChoices(...departmentChoices)
    ),

  new SlashCommandBuilder()
    .setName("setrank")
    .setDescription("Assign a specific rank.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to assign.")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Choose a department.")
        .setRequired(true)
        .addChoices(...departmentChoices)
    )
    .addStringOption(o =>
      o.setName("rank")
        .setDescription("Enter the exact rank name.")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Check a member's rank.")
    .addUserOption(o =>
      o.setName("member")
        .setDescription("Member to check.")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Choose a department.")
        .setRequired(true)
        .addChoices(...departmentChoices)
    ),

  new SlashCommandBuilder()
    .setName("ranks")
    .setDescription("Display department ranks.")
    .addStringOption(o =>
      o.setName("department")
        .setDescription("Choose a department.")
        .setRequired(true)
        .addChoices(...departmentChoices)
    )
].map(command => command.toJSON());

// =====================================
