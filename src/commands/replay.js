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
    name: "replay",

    async execute({ client, message }) {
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

            const track = player.queue.current;

            if (!track) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ There is no song currently playing."
                        )
                    ]
                });
            }

            const title =
                track.info?.title || "Unknown Title";

            // Restart current song
            await player.seek(0);

            await message.channel.send({
                embeds: [
                    createEmbed(
                        `🔄 Replaying **${title}** from the beginning.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Replay command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while replaying the song."
                    )
                ]
            }).catch(() => {});
        }
    }
};