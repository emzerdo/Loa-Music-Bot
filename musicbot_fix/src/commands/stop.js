const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "stop",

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

            // ==========================================
            // CHECK 24/7
            // ==========================================

            const is247 = player.getData("247") === true;

            // ==========================================
            // STOP MUSIC
            // ==========================================

            await player.stopPlaying();

            // ==========================================
            // CLEAR QUEUE
            // ==========================================

            if (player.queue?.tracks) {
                while (player.queue.tracks.length > 0) {
                    player.queue.remove(0);
                }
            }

            // ==========================================
            // DISCONNECT ONLY IF 24/7 IS OFF
            // ==========================================

            if (!is247) {
                await player.disconnect();
            }

            // ==========================================
            // RESPONSE
            // ==========================================

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setDescription(
                    is247
                        ? "⏹️ Music stopped and the queue was cleared.\n🔒 **24/7 mode is enabled, so I'm staying in the voice channel.**"
                        : "⏹️ Music stopped and the queue was cleared."
                )
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error("❌ Stop command error:", error);

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while stopping the music."
                        )
                ]
            }).catch(() => {});
        }
    }
};