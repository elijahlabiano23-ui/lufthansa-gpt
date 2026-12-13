require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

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
      "Junior Pilot"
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

function getPermissions(name) {
  if (
    name === "🛡️ Head Administrator" ||
    name === "Senior Administrator" ||
    name === "Head Moderator"
  ) {
    return [
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers
    ];
  }

  if (
    name === "Administrator" ||
    name === "Senior Moderator" ||
    name === "Moderator"
  ) {
    return [
      PermissionFlagsBits.ManageMessages
    ];
  }

  return [];
}

const command = new SlashCommandBuilder()
  .setName("bulkroles")
  .setDescription("Lufthansa GPT bulk role maker")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand(sub =>
    sub.setName("preview")
      .setDescription("Preview all roles")
  )
  .addSubcommand(sub =>
    sub.setName("create")
      .setDescription("Create all roles")
      .addBooleanOption(option =>
        option.setName("confirm")
          .setDescription("Confirm role creation")
          .setRequired(true)
      )
  );

const rest = new REST({ version: "10" })
  .setToken(process.env.DISCORD_TOKEN);

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: [command.toJSON()] }
  );

  console.log("Commands registered!");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "bulkroles") return;

  if (!interaction.memberPermissions.has(
    PermissionFlagsBits.Administrator
  )) {
    return interaction.reply({
      content: "Administrator permission required.",
      ephemeral: true
    });
  }

  const action = interaction.options.getSubcommand();

  if (action === "preview") {
    const pages = departments.map(department =>
      `**${department.name}**\n` +
      department.roles.map(role => `• ${role}`).join("\n")
    );

    await interaction.reply({
      content: "**Lufthansa GPT – Role Preview**",
      ephemeral: true
    });

    for (const page of pages) {
      await interaction.followUp({
        content: page,
        ephemeral: true
      });
    }
  }

  if (action === "create") {
    if (!interaction.options.getBoolean("confirm")) {
      return interaction.reply({
        content: "Creation cancelled.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const guildId = interaction.guildId;
    let created = 0;
    let skipped = 0;

    try {
  if (!guildId) {
    return interaction.editReply("This command must be used inside a server.");
  }

  const guild = interaction.guild ?? await client.guilds.fetch(guildId);

  const existing = await guild.roles.fetch();
      const existingNames = new Set(
        existing.map(role => role.name)
      );

      for (const department of departments) {
        for (const name of department.roles) {
          if (existingNames.has(name)) {
            skipped++;
            continue;
          }

          await guild.roles.create({
            name,
            permissions: getPermissions(name),
            reason: "Lufthansa GPT bulk role setup"
          });

          existingNames.add(name);
          created++;
        }
      }

      await interaction.editReply(
        `✅ Role creation finished!\n` +
        `Created: ${created}\n` +
        `Already existed: ${skipped}\n` +
        `Departments: ${departments.length}\n\n` +
        `Please check role positions in Server Settings.`
      );

    } catch (error) {
      console.error(error);

      await interaction.editReply(
        `⚠️ Error: ${error.message}\nCreated before error: ${created}`
      );
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
