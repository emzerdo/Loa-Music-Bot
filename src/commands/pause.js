const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "pause",

    async execute({ client, message }) {
        try {
            const player = client.lavalink.getPlayer(message.guild.id);

            if (!player) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription("❌ There is no active music player.")
                    ]
                });
            }

            const voiceChannel = message.member?.voice?.channel;

            if (!voiceChannel) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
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
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ You must be in the same voice channel as the bot."
                            )
                    ]
                });
            }

            if (player.paused) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription("⏸️ The music is already paused.")
                    ]
                });
            }

            await player.pause();

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setDescription("⏸️ Music has been paused.")
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error("❌ Pause command error:", error);

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while pausing the music."
                        )
                ]
            }).catch(() => {});
        }
    }
};