const { Client, GatewayIntentBits, Collection, Partials, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('OK'));
app.listen(process.env.PORT || 3000);

let prefix = "!";
try {
    const ayarlar = require('./ayarlar.json');
    prefix = ayarlar.prefix || prefix;
} catch (e) {}
const token = process.env.TOKEN;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates
    ],
    partials: [Partials.Channel]
});

client.commands = new Collection();
client.aliases = new Collection();


// KOMUT YÜKLEME
fs.readdir('./komutlar/', (err, files) => {
    if (err) console.error(err);

    files.forEach(file => {
        const props = require(`./komutlar/${file}`);
        client.commands.set(props.help.name, props);

        props.conf.aliases.forEach(alias => {
            client.aliases.set(alias, props.help.name);
        });
    });
});


// 🔥 KOMUT SİSTEMİ (EN ÖNEMLİ KISIM)
client.on('messageCreate', async (message) => {
    if (!message.guild) return;
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/g);
    const cmd = args.shift().toLowerCase();

    const command =
        client.commands.get(cmd) ||
        client.commands.find(x => x.conf.aliases.includes(cmd));

    if (!command) return;

    try {
        command.run(client, message, args);
    } catch (err) {
        console.error(err);
    }
});


client.on('ready', () => {
    console.log(`Bot hazır: ${client.user.tag}`);
});

client.on("guildCreate", async (guild) => {

       const allowedGuilds = [
             "1507792882277552311",
             "1385929278860038175"
];

    if (!allowedGuilds.includes(guild.id)) {

        try {
            const channel = guild.systemChannel;

            if (channel) {
                channel.send("⚠️ Bu bot özel kullanım içindir. Sunucudan çıkılıyor...");
            }

            await guild.leave();

        } catch (err) {
            console.log("Guild leave error:", err);
        }
    }
});

client.login(token);