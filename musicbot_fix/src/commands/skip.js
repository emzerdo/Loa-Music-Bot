const { EmbedBuilder } = require("discord.js");
const { addHistory } = require("../utils/musicHistory");

module.exports = {
    name: "skip",

    async execute({ client, message }) {
        try {
            const player = client.lavalink.getPlayer(message.guild.id);

            if (!player) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ There is no active music player."
                            )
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

            const currentTrack = player.queue.current;

            if (!currentTrack) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ There is no song playing."
                            )
                    ]
                });
            }

            const skippedTitle =
                currentTrack.info?.title || "Current track";

            // ==========================================
            // SAVE CURRENT TRACK TO HISTORY
            // ==========================================

            addHistory(
                message.guild.id,
                currentTrack
            );

            // ==========================================
            // SKIP
            // ==========================================

            await player.skip();

            // ==========================================
            // RESPONSE
            // ==========================================

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setDescription(
                    `⏭️ Skipped **${skippedTitle}**.`
                )
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error(
                "❌ Skip command error:",
                error
            );

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while skipping the song."
                        )
                ]
            }).catch(() => {});
        }
    }
};