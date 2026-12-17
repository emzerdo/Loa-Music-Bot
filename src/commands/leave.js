const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "leave",

    async execute({ client, message }) {
        try {
            const player = client.lavalink.getPlayer(
                message.guild.id
            );

            if (!player || !player.connected) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ I'm not connected to a voice channel."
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

            // ==========================================
            // 24/7 CHECK
            // ==========================================

            const is247 =
                player.getData("247") === true;

            if (is247) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "🔒 **24/7 mode is enabled.**\n\nI can't leave the voice channel while 24/7 mode is active."
                            )
                            .setFooter({
                                text: "Loa Music"
                            })
                    ]
                });
            }

            // ==========================================
            // MARK MANUAL LEAVE
            // ==========================================

            player.setData("manualLeave", true);

            // ==========================================
            // STOP MUSIC
            // ==========================================

            if (player.playing || player.paused) {
                await player.stopPlaying();
            }

            // ==========================================
            // CLEAR QUEUE
            // ==========================================

            if (
                player.queue &&
                typeof player.queue.clear === "function"
            ) {
                player.queue.clear();
            }

            // ==========================================
            // DISCONNECT
            // ==========================================

            await player.disconnect();

            // ==========================================
            // SUCCESS MESSAGE
            // ==========================================

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setTitle("👋 Disconnected")
                .setDescription(
                    "I've left the voice channel and cleared the music queue."
                )
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error(
                "❌ Leave command error:",
                error
            );

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while leaving the voice channel."
                        )
                ]
            }).catch(() => {});
        }
    }
};