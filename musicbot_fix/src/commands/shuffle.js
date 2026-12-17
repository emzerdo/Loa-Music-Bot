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
    name: "shuffle",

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

            const voiceChannel = message.member?.voice?.channel;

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
            // CHECK QUEUE
            // ==========================================

            const queue = player.queue;

            if (!queue || !queue.tracks || queue.tracks.length < 2) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ You need at least **2 songs in the queue** to shuffle."
                        )
                    ]
                });
            }

            // ==========================================
            // SHUFFLE QUEUE
            // ==========================================

            const tracks = [...queue.tracks];

            for (let i = tracks.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));

                [tracks[i], tracks[j]] = [
                    tracks[j],
                    tracks[i]
                ];
            }

            // Clear existing queue
            while (queue.tracks.length > 0) {
                queue.remove(0);
            }

            // Add shuffled tracks
            for (const track of tracks) {
                queue.add(track);
            }

            // ==========================================
            // SUCCESS
            // ==========================================

            await message.channel.send({
                embeds: [
                    createEmbed(
                        `🔀 Shuffled **${tracks.length} songs** in the queue.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Shuffle command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while shuffling the queue."
                    )
                ]
            }).catch(() => {});
        }
    }
};