const { EmbedBuilder } = require('discord.js');

exports.run = async (client, message, args) => {

    if (!message.member.permissions.has("Administrator")) {
        return message.reply("Yetkin yok.");
    }

    const mesaj = args.join(' ');
    if (!mesaj) return message.reply("Bir mesaj yazmalısın.");

    message.channel.send("Duyuru başlatıldı...");

    const members = await message.guild.members.fetch();

    let basarili = 0;
    let basarisiz = 0;

    for (const [, uye] of members) {
        if (uye.user.bot) continue;
        try {
            await uye.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("Blue")
                        .setDescription(mesaj)
                ]
            });
            basarili++;
            await new Promise(r => setTimeout(r, 900));
        } catch {
            basarisiz++;
        }
    }

    message.channel.send(`Bitti. Basarili: ${basarili} | Basarisiz: ${basarisiz}`);
};

exports.conf = {
    aliases: ["duyur"]
};

exports.help = {
    name: "duyuru"
};
