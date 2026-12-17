const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "filters",

    async execute({ message }) {
        const embed = new EmbedBuilder()
            .setColor("#808080")
            .setAuthor({
                name: "Loa Music • Audio Filters"
            })
            .setTitle("🎚️ Available Filters")
            .setDescription(
                "Transform the sound of the current track with one of the filters below."
            )
            .addFields(
                {
                    name: "🔊 Bassboost",
                    value: "`>filter bassboost`\nBoosts the bass for a deeper sound.",
                    inline: false
                },
                {
                    name: "🌙 Nightcore",
                    value: "`>filter nightcore`\nIncreases the speed and pitch.",
                    inline: false
                },
                {
                    name: "🐌 Slowed",
                    value: "`>filter slowed`\nSlows the current song down.",
                    inline: false
                },
                {
                    name: "⚡ Speed Up",
                    value: "`>filter speedup`\nMakes the current song play faster.",
                    inline: false
                },
                {
                    name: "🎚️ Normal",
                    value: "`>filter normal`\nRemoves all active filters.",
                    inline: false
                }
            )
            .setFooter({
                text: `Loa Music • Requested by ${message.author.username}`
            })
            .setTimestamp();

        await message.channel.send({
            embeds: [embed]
        });
    }
};