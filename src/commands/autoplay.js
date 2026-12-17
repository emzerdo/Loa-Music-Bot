const { EmbedBuilder } = require("discord.js");

function createEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(description)
        .setFooter({
            text: "Loa Music"
        });
}

module.exports = {
    name: "autoplay",

    async execute({ client, message, args }) {
        try {
            const player = client.lavalink.getPlayer(
                message.guild.id
            );

            if (!player) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ There is no active music player."
                        )
                    ]
                });
            }

            const voiceChannel =
                message.member?.voice?.channel;

            if (!voiceChannel) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ You must be in a voice channel to use this command."
                        )
                    ]
                });
            }

            if (
                player.voiceChannelId &&
                player.voiceChannelId !== voiceChannel.id
            ) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ You must be in the same voice channel as the bot."
                        )
                    ]
                });
            }

            // ==========================================
            // ON
            // ==========================================

            if (args[0]?.toLowerCase() === "on") {
                player.setData("autoplay", true);

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🔄 **Autoplay enabled.**\n\nI'll automatically continue with another song when the queue ends."
                        )
                    ]
                });
            }

            // ==========================================
            // OFF
            // ==========================================

            if (args[0]?.toLowerCase() === "off") {
                player.setData("autoplay", false);

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "⏹️ **Autoplay disabled.**"
                        )
                    ]
                });
            }

            // ==========================================
            // TOGGLE
            // ==========================================

            const current =
                player.getData("autoplay") === true;

            player.setData("autoplay", !current);

            return message.channel.send({
                embeds: [
                    createEmbed(
                        !current
                            ? "🔄 **Autoplay enabled.**\n\nI'll automatically continue with another song when the queue ends."
                            : "⏹️ **Autoplay disabled.**"
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Autoplay command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while changing autoplay."
                    )
                ]
            }).catch(() => {});
        }
    }
};