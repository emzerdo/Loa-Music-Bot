const { EmbedBuilder } = require("discord.js");
const {
    addHistory,
    getPrevious
} = require("../utils/musicHistory");

module.exports = {
    name: "interactionCreate",

    async execute(client, interaction) {
        if (!interaction.isButton()) return;

// Help menu buttons are handled by the help command collector
if (
    interaction.customId.startsWith("loa_help_")
) {
    return;
}

        const player = client.lavalink.getPlayer(interaction.guildId);

        if (!player) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription("❌ There is no active music player.")
                ],
                ephemeral: true
            });
        }

        const voiceChannel = interaction.member?.voice?.channel;

        if (!voiceChannel) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ You must be in a voice channel to use the music controls."
                        )
                ],
                ephemeral: true
            });
        }

        if (
            player.voiceChannelId &&
            player.voiceChannelId !== voiceChannel.id
        ) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ You must be in the same voice channel as the bot."
                        )
                ],
                ephemeral: true
            });
        }

        try {
            switch (interaction.customId) {

                // =========================
                // PAUSE / RESUME
                // =========================

                case "music_pause": {

                    if (player.paused) {
                        await player.resume();

                        const row = interaction.message.components[0];

                        const updatedButtons = row.components.map(button => {
                            if (button.customId === "music_pause") {
                                return {
                                    type: 2,
                                    style: 2,
                                    label: null,
                                    emoji: {
                                        name: "⏸️"
                                    },
                                    custom_id: "music_pause"
                                };
                            }

                            return button;
                        });

                        await interaction.update({
                            components: [
                                {
                                    type: 1,
                                    components: updatedButtons
                                }
                            ]
                        });

                        return;
                    }

                    await player.pause();

                    const row = interaction.message.components[0];

                    const updatedButtons = row.components.map(button => {
                        if (button.customId === "music_pause") {
                            return {
                                type: 2,
                                style: 2,
                                label: null,
                                emoji: {
                                    name: "▶️"
                                },
                                custom_id: "music_pause"
                            };
                        }

                        return button;
                    });

                    await interaction.update({
                        components: [
                            {
                                type: 1,
                                components: updatedButtons
                            }
                        ]
                    });

                    break;
                }

                // =========================
                // SKIP
                // =========================

                case "music_skip": {

                    const currentTrack = player.queue.current;

                    if (!currentTrack) {
                        return interaction.reply({
                            embeds: [
                                new EmbedBuilder()
                                    .setColor("#808080")
                                    .setDescription(
                                        "❌ There is no song playing."
                                    )
                            ],
                            ephemeral: true
                        });
                    }

                    // Save current track to history
                    addHistory(
                        interaction.guildId,
                        currentTrack
                    );

                    await player.skip();

                    await interaction.reply({
                        embeds: [
                            new EmbedBuilder()
                                .setColor("#808080")
                                .setDescription("⏭️ Song skipped.")
                        ],
                        ephemeral: true
                    });

                    break;
                }

                // =========================
                // STOP
                // =========================

                case "music_stop": {

                    await player.stopPlaying();
                    await player.disconnect();

                    await interaction.update({
                        components: []
                    });

                    break;
                }

                // =========================
                // PREVIOUS
                // =========================

                case "music_previous": {

                    const previousTrack = getPrevious(
                        interaction.guildId
                    );

                    if (!previousTrack) {
                        return interaction.reply({
                            embeds: [
                                new EmbedBuilder()
                                    .setColor("#808080")
                                    .setDescription(
                                        "❌ There is no previous track."
                                    )
                            ],
                            ephemeral: true
                        });
                    }

                    const currentTrack = player.queue.current;

                    // Save current track so it can be returned to later
                    if (currentTrack) {
                        addHistory(
                            interaction.guildId,
                            currentTrack
                        );
                    }

                    // Stop current track
                    await player.stopPlaying();

                    // Add previous track normally
                    player.queue.add(previousTrack);

                    // Play previous track
                    await player.play();

                    await interaction.reply({
                        embeds: [
                            new EmbedBuilder()
                                .setColor("#808080")
                                .setDescription(
                                    `⏮️ Playing previous track: **${previousTrack.info?.title || "Unknown Title"}**`
                                )
                        ],
                        ephemeral: true
                    });

                    break;
                }
            }

        } catch (error) {
            console.error("❌ Music button error:", error);

            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                "❌ Something went wrong while using that button."
                            )
                    ],
                    ephemeral: true
                }).catch(() => {});
            }
        }
    }
};