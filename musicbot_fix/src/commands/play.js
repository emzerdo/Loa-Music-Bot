const { EmbedBuilder } = require("discord.js");

function createErrorEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(`❌ ${description}`);
}

module.exports = {
    name: "play",

    async execute({ client, message, args }) {
        try {
            // ==========================================
            // QUERY CHECK
            // ==========================================

            if (!args.length) {
                return message.reply({
                    embeds: [
                        createErrorEmbed(
                            `Please provide a song name.\n\nExample: \`>play Afsanay\``
                        )
                    ]
                });
            }

            // ==========================================
            // VOICE CHANNEL CHECK
            // ==========================================

            const voiceChannel = message.member?.voice?.channel;

            if (!voiceChannel) {
                return message.reply({
                    embeds: [
                        createErrorEmbed(
                            "You must be in a voice channel to use this command."
                        )
                    ]
                });
            }

            // ==========================================
            // CREATE / GET PLAYER
            // ==========================================

            let player = client.lavalink.getPlayer(message.guild.id);

            if (!player) {
                player = client.lavalink.createPlayer({
                    guildId: message.guild.id,
                    voiceChannelId: voiceChannel.id,
                    textChannelId: message.channel.id,

                    selfDeaf: true,
                    selfMute: false,

                    volume: 75
                });
            } else {
                if (
                    player.voiceChannelId &&
                    player.voiceChannelId !== voiceChannel.id
                ) {
                    return message.reply({
                        embeds: [
                            createErrorEmbed(
                                `I'm already playing music in <#${player.voiceChannelId}>.`
                            )
                        ]
                    });
                }

                player.voiceChannelId = voiceChannel.id;
                player.textChannelId = message.channel.id;
            }

            // ==========================================
            // CONNECT
            // ==========================================

            if (!player.connected) {
                await player.connect();
            }

            // ==========================================
            // SEARCH
            // ==========================================

            const query = args.join(" ");

            let result = await player.search(
    {
        query,
        source: "ytmsearch"
    },
    message.author
);

// YT Music search failed → normal YouTube search
if (!result?.tracks?.length) {
    result = await player.search(
        {
            query,
            source: "ytsearch"
        },
        message.author
    );
}

            if (
                !result ||
                !result.tracks ||
                result.tracks.length === 0
            ) {
                return message.reply({
                    embeds: [
                        createErrorEmbed(
                            `No results found for **${query}**.`
                        )
                    ]
                });
            }

            // ==========================================
            // GET TRACK
            // ==========================================

            const track = result.tracks[0];

            // Save requester
            track.requester = message.author;

            // ==========================================
            // CHECK CURRENT PLAYBACK
            // ==========================================

            const alreadyPlaying =
                player.playing ||
                player.paused ||
                !!player.queue.current;

            // ==========================================
            // ADD TO QUEUE
            // ==========================================

            player.queue.add(track);

            const title =
                track.info?.title || "Unknown Title";

            // ==========================================
            // START PLAYBACK
            // ==========================================

            if (!alreadyPlaying) {
                await player.play();

                // DON'T SEND PANEL HERE.
                // trackStart event handles the Now Playing panel.

                return;
            }

            // ==========================================
            // ALREADY PLAYING
            // ==========================================

            await message.channel.send({
                content: `🎵 Added track **${title}** to the queue!`
            });

        } catch (error) {
            console.error(
                "❌ Play command error:",
                error
            );

            await message.reply({
                embeds: [
                    createErrorEmbed(
                        "Something went wrong while trying to play that track."
                    )
                ]
            }).catch(() => {});
        }
    }
};