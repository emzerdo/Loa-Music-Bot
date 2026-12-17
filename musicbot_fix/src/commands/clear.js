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
    name: "clear",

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
            // COMMAND CHECK
            // ==========================================

            if (
                !args.length ||
                args[0].toLowerCase() !== "queue"
            ) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Usage: `>clear queue`"
                        )
                    ]
                });
            }

            // ==========================================
            // QUEUE CHECK
            // ==========================================

            const queue = player.queue;

            if (!queue || !queue.tracks) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ The queue is already empty."
                        )
                    ]
                });
            }

            if (queue.tracks.length === 0) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ The queue is already empty."
                        )
                    ]
                });
            }

            const count = queue.tracks.length;

            // ==========================================
            // CLEAR WAITING QUEUE
            // ==========================================

            while (queue.tracks.length > 0) {
                queue.remove(0);
            }

            // ==========================================
            // SUCCESS
            // ==========================================

            await message.channel.send({
                embeds: [
                    createEmbed(
                        `🗑️ Cleared **${count} songs** from the queue.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Clear queue command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while clearing the queue."
                    )
                ]
            }).catch(() => {});
        }
    }
};