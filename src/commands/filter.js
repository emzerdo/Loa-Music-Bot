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
    name: "filter",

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

            if (!player.queue.current) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ There is no song currently playing."
                        )
                    ]
                });
            }

            const filter = args
                .join("")
                .toLowerCase();

            if (!filter) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Please provide a filter.\n\nExample: `>filter bassboost`"
                        )
                    ]
                });
            }

            const filterManager =
                player.filterManager;

            if (!filterManager) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Filters are not available on this player."
                        )
                    ]
                });
            }

            // ==========================================
            // NORMAL / RESET
            // ==========================================

            if (
                filter === "normal" ||
                filter === "reset" ||
                filter === "off"
            ) {
                await filterManager.resetFilters();

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🎚️ **Filters reset!**\n\nThe song is back to normal."
                        )
                    ]
                });
            }

            // ==========================================
            // BASSBOOST
            // ==========================================

            if (
                filter === "bassboost" ||
                filter === "bass"
            ) {
                await filterManager.resetFilters();

                filterManager.equalizerBands = [
                    { band: 0, gain: 0.35 },
                    { band: 1, gain: 0.30 },
                    { band: 2, gain: 0.25 },
                    { band: 3, gain: 0.20 },
                    { band: 4, gain: 0.15 }
                ];

                filterManager.filters.equalizer = true;

                await filterManager.applyPlayerFilters();

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🔊 **Bassboost enabled!**\n\nThe bass has been boosted."
                        )
                    ]
                });
            }

            // ==========================================
            // NIGHTCORE
            // ==========================================

            if (filter === "nightcore") {
                await filterManager.resetFilters();

                filterManager.data.timescale = {
                    speed: 1.25,
                    pitch: 1.25,
                    rate: 1
                };

                filterManager.filters.timescale = true;

                await filterManager.applyPlayerFilters();

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🌙 **Nightcore enabled!**\n\nSpeed and pitch have been increased."
                        )
                    ]
                });
            }

            // ==========================================
            // SLOWED
            // ==========================================

            if (
                filter === "slowed" ||
                filter === "slow"
            ) {
                await filterManager.resetFilters();

                await filterManager.setSpeed(0.80);

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🐌 **Slowed enabled!**\n\nThe song is now playing slower."
                        )
                    ]
                });
            }

            // ==========================================
            // SPEED UP
            // ==========================================

            if (
                filter === "speedup" ||
                filter === "spedup" ||
                filter === "speed"
            ) {
                await filterManager.resetFilters();

                await filterManager.setSpeed(1.25);

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "⚡ **Speed Up enabled!**\n\nThe song is now playing faster."
                        )
                    ]
                });
            }

            // ==========================================
            // UNKNOWN FILTER
            // ==========================================

            return message.reply({
                embeds: [
                    createEmbed(
                        `❌ Unknown filter: **${args.join(" ")}**\n\nUse \`>filters\` to see available filters.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Filter command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while applying the filter."
                    )
                ]
            }).catch(() => {});
        }
    }
};