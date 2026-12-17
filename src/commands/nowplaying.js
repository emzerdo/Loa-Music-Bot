const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

function formatDuration(ms) {
    if (!ms || ms < 0) return "00:00";

    const totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function createProgressBar(position, duration) {
    if (!duration || duration <= 0) {
        return "━━━━━━━━━━━━━━━━━━━━";
    }

    const progress = Math.min(position / duration, 1);
    const totalBlocks = 20;
    const currentBlock = Math.floor(progress * totalBlocks);

    return (
        "▬".repeat(Math.max(0, currentBlock)) +
        "🔘" +
        "▬".repeat(Math.max(0, totalBlocks - currentBlock))
    );
}

module.exports = {
    name: "nowplaying",

    async execute({ client, message }) {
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

            const info = track.info || {};

            const title =
                info.title || "Unknown Title";

            const author =
                info.author || "Unknown Artist";

            const durationMs =
                info.duration || 0;

            const positionMs =
                player.position || 0;

            const duration =
                formatDuration(durationMs);

            const position =
                formatDuration(positionMs);

            const volume =
                player.volume ?? 75;

            const status =
                player.paused
                    ? "⏸️ Paused"
                    : "▶️ Playing";

            const requester =
                track.requester
                    ? track.requester.toString()
                    : "Unknown";

            const progressBar =
                createProgressBar(
                    positionMs,
                    durationMs
                );

            const artwork =
                info.artworkUrl ||
                info.thumbnail ||
                null;

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setTitle(`🎵 ${title}`)
                .setDescription(
                    `**${author}**\n\n` +
                    `${status}\n\n` +
                    `${progressBar}\n` +
                    `\`${position} / ${duration}\`\n\n` +
                    `🔊 Volume: **${volume}%**\n` +
                    `👤 Requested by: ${requester}`
                )
                .setFooter({
                    text: "Loa Music • Now Playing"
                });

            if (artwork) {
                embed.setImage(artwork);
            }

            const buttons =
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId("music_previous")
                        .setEmoji("⏮️")
                        .setStyle(ButtonStyle.Secondary),

                    new ButtonBuilder()
                        .setCustomId("music_pause")
                        .setEmoji(
                            player.paused
                                ? "▶️"
                                : "⏸️"
                        )
                        .setStyle(ButtonStyle.Secondary),

                    new ButtonBuilder()
                        .setCustomId("music_skip")
                        .setEmoji("⏭️")
                        .setStyle(ButtonStyle.Secondary),

                    new ButtonBuilder()
                        .setCustomId("music_stop")
                        .setEmoji("⏹️")
                        .setStyle(ButtonStyle.Secondary)
                );

            await message.channel.send({
                embeds: [embed],
                components: [buttons]
            });

        } catch (error) {
            console.error(
                "❌ Now Playing command error:",
                error
            );

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while getting the current song."
                        )
                ]
            }).catch(() => {});
        }
    }
};