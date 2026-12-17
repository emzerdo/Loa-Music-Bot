const { EmbedBuilder } = require("discord.js");
const { getLyrics } = require("genius-lyrics-api");

module.exports = {
    name: "lyrics",

    async execute({ client, message, args }) {
        try {
            const player = client.lavalink.getPlayer(
                message.guild.id
            );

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

            const track = player.queue.current;

            if (!track) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ There is no song currently playing."
                            )
                    ]
                });
            }

            const title =
                track.info?.title || "";

            const artist =
                track.info?.author || "";

            if (!title) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ Could not identify the current song."
                            )
                    ]
                });
            }

            // ==========================================
            // SEARCH LYRICS
            // ==========================================

            const lyrics = await getLyrics({
                apiKey: process.env.GENIUS_API_KEY,
                title: title,
                artist: artist
            });

            if (!lyrics) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setTitle(title)
                            .setDescription(
                                `❌ Lyrics not found for **${title}**.`
                            )
                            .setFooter({
                                text: "Loa Music"
                            })
                    ]
                });
            }

            // ==========================================
            // DISCORD MESSAGE LIMIT
            // ==========================================

            const maxLength = 3900;

            let lyricsText = lyrics;

            if (lyricsText.length > maxLength) {
                lyricsText =
                    lyricsText.substring(0, maxLength) +
                    "\n\n... Lyrics truncated.";
            }

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setTitle(`🎵 ${title}`)
                .setDescription(
                    `**${artist}**\n\n${lyricsText}`
                )
                .setFooter({
                    text: "Loa Music • Lyrics"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error(
                "❌ Lyrics command error:",
                error
            );

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while fetching the lyrics."
                        )
                ]
            }).catch(() => {});
        }
    }
};