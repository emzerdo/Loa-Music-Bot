const { EmbedBuilder } = require("discord.js");

const {
    addHistory,
    getPrevious
} = require("../utils/musicHistory");

function errorEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(`❌ ${description}`);
}

module.exports = {
    name: "previous",

    async execute({ client, message }) {
        try {
            // ==========================================
            // VOICE CHANNEL
            // ==========================================

            const voiceChannel = message.member?.voice?.channel;

            if (!voiceChannel) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "You must be in a voice channel to use this command."
                        )
                    ]
                });
            }

            // ==========================================
            // PLAYER
            // ==========================================

            const player = client.lavalink.getPlayer(
                message.guild.id
            );

            if (!player) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "There is no active music player."
                        )
                    ]
                });
            }

            // ==========================================
            // SAME VOICE CHANNEL
            // ==========================================

            if (
                player.voiceChannelId &&
                player.voiceChannelId !== voiceChannel.id
            ) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "You must be in the same voice channel as the bot."
                        )
                    ]
                });
            }

            // ==========================================
            // GET PREVIOUS
            // ==========================================

            const previousTrack = getPrevious(
                message.guild.id
            );

            if (!previousTrack) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "There is no previous track."
                        )
                    ]
                });
            }

            // ==========================================
            // SAVE CURRENT TO HISTORY
            // ==========================================

            const currentTrack = player.queue.current;

            if (currentTrack) {
                addHistory(
                    message.guild.id,
                    currentTrack
                );
            }

            // ==========================================
            // STOP WITHOUT CLEARING QUEUE
            // ==========================================

            await player.stopPlaying(false, false);

            // ==========================================
            // PLAY PREVIOUS DIRECTLY
            // ==========================================

            await player.play({
                track: {
                    encoded: previousTrack.info?.encoded,
                    identifier: previousTrack.info?.identifier
                },
                clientTrack: previousTrack
            });

            // ==========================================
            // RESPONSE
            // ==========================================

            const title =
                previousTrack.info?.title ||
                "Unknown Title";

            await message.channel.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            `⏮️ Playing previous track: **${title}**`
                        )
                        .setFooter({
                            text: "Loa Music"
                        })
                ]
            });

        } catch (error) {
            console.error(
                "❌ Previous command error:",
                error
            );

            await message.reply({
                embeds: [
                    errorEmbed(
                        "Something went wrong while playing the previous track."
                    )
                ]
            }).catch(() => {});
        }
    }
};