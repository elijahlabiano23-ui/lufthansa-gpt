
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check if Lufthansa GPT is online"),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show Lufthansa GPT commands")
].map(command => command.toJSON());

const rest = new REST({ version: "10" })
  .setToken(process.env.DISCORD_TOKEN);

client.once("ready", async () => {
  console.log(`${client.user.tag} is online!`);

  try {
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );

    console.log("Slash commands registered!");
  } catch (error) {
    console.error(error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "ping") {
    await interaction.reply("✈️ Lufthansa GPT is operational!");
  }

  if (interaction.commandName === "help") {
    await interaction.reply({
      content:
        "**✈️ Lufthansa GPT Commands**\n" +
        "`/ping` - Check bot status\n" +
        "`/help` - Show commands\n\n" +
        "More pilot management features coming soon!",
      ephemeral: true
    });
  }
});

client.login(process.env.DISCORD_TOKEN);
