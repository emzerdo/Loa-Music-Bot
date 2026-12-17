const { EmbedBuilder } = require("discord.js");

function createEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(description)
        .setFooter({
            text: "Loa Music"
        });
}

function parseTime(input) {
    if (!input) return null;

    // Seconds: 90
    if (/^\d+$/.test(input)) {
        return Number(input) * 1000;
    }

    // MM:SS or HH:MM:SS
    const parts = input.split(":").map(Number);

    if (parts.some(Number.isNaN)) {
        return null;
    }

    if (parts.length === 2) {
        const [minutes, seconds] = parts;

        if (seconds >= 60) return null;

        return (minutes * 60 + seconds) * 1000;
    }

    if (parts.length === 3) {
        const [hours, minutes, seconds] = parts;

        if (minutes >= 60 || seconds >= 60) return null;

        return (
            (hours * 3600 +
                minutes * 60 +
                seconds) *
            1000
        );
    }

    return null;
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

module.exports = {
    name: "seek",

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

            const currentTrack =
                player.queue.current;

            if (!currentTrack) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ There is no song currently playing."
                        )
                    ]
                });
            }

            if (!args.length) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Please provide a time.\n\n" +
                            "Examples:\n" +
                            "`>seek 90`\n" +
                            "`>seek 1:30`\n" +
                            "`>seek 1:30:00`"
                        )
                    ]
                });
            }

            const position = parseTime(args[0]);

            if (position === null) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Invalid time format."
                        )
                    ]
                });
            }

            const duration =
                currentTrack.info?.duration || 0;

            if (position >= duration) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            `❌ That position is outside the song duration (**${formatTime(duration)}**).`
                        )
                    ]
                });
            }

            await player.seek(position);

            await message.channel.send({
                embeds: [
                    createEmbed(
                        `⏩ Seeked to **${formatTime(position)}**.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Seek command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while seeking the song."
                    )
                ]
            }).catch(() => {});
        }
    }
};