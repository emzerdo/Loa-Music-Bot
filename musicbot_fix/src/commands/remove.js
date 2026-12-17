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
    name: "remove",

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
            // ARGUMENT CHECK
            // ==========================================

            if (
                args.length < 2 ||
                args[0].toLowerCase() !== "queue"
            ) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Usage: `>remove queue <number>`\n\nExample: `>remove queue 2`"
                        )
                    ]
                });
            }

            const position = Number(args[1]);

            if (!Number.isInteger(position) || position < 1) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Please provide a valid queue number."
                        )
                    ]
                });
            }

            // ==========================================
            // GET QUEUE
            // ==========================================

            const queue = player.queue;

            if (!queue || !queue.tracks) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ The queue is empty."
                        )
                    ]
                });
            }

            if (position > queue.tracks.length) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            `❌ There is no song at queue position **${position}**.`
                        )
                    ]
                });
            }

            // ==========================================
            // GET TRACK
            // ==========================================

            const track = queue.tracks[position - 1];

            const title =
                track?.info?.title || "Unknown Title";

            // ==========================================
            // REMOVE TRACK
            // ==========================================

            queue.remove(position - 1);

            // ==========================================
            // SUCCESS
            // ==========================================

            await message.channel.send({
                embeds: [
                    createEmbed(
                        `🗑️ Removed **${title}** from queue.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Remove command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while removing that song."
                    )
                ]
            }).catch(() => {});
        }
    }
};