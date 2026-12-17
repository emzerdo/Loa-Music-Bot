const { EmbedBuilder } = require("discord.js");
const Guild247 = require("../models/Guild247");

function createEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(description)
        .setFooter({
            text: "Loa Music"
        });
}

module.exports = {
    name: "247",

    async execute({ client, message, args }) {
        try {
            let player = client.lavalink.getPlayer(
                message.guild.id
            );

            const action =
                args[0]?.toLowerCase();

            // ==========================================
            // ENABLE
            // ==========================================

            if (action === "on") {
                if (!player || !player.connected) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ The bot must be connected to a voice channel first."
                            )
                        ]
                    });
                }

                const voiceChannelId =
                    player.voiceChannelId;

                if (!voiceChannelId) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ I couldn't detect my voice channel."
                            )
                        ]
                    });
                }

                await Guild247.findOneAndUpdate(
                    {
                        guildId: message.guild.id
                    },
                    {
                        guildId: message.guild.id,
                        enabled: true,
                        voiceChannelId,
                        textChannelId:
                            player.textChannelId ||
                            message.channel.id
                    },
                    {
                        upsert: true,
                        new: true
                    }
                );

                player.setData("247", true);
                player.setData(
                    "manualLeave",
                    false
                );

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🔒 **24/7 mode enabled.**\n\nI'll stay connected to the voice channel, even after a restart."
                        )
                    ]
                });
            }

            // ==========================================
            // DISABLE
            // ==========================================

            if (action === "off") {
                await Guild247.findOneAndUpdate(
                    {
                        guildId: message.guild.id
                    },
                    {
                        enabled: false
                    }
                );

                if (player) {
                    player.setData("247", false);
                    player.setData(
                        "manualLeave",
                        false
                    );
                }

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🔓 **24/7 mode disabled.**\n\nI won't automatically reconnect after leaving or restarting."
                        )
                    ]
                });
            }

            // ==========================================
            // TOGGLE
            // ==========================================

            const saved247 =
                await Guild247.findOne({
                    guildId: message.guild.id
                });

            const current =
                saved247?.enabled === true;

            if (!current) {
                if (!player || !player.connected) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ The bot must be connected to a voice channel first."
                            )
                        ]
                    });
                }

                const voiceChannelId =
                    player.voiceChannelId;

                if (!voiceChannelId) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ I couldn't detect my voice channel."
                            )
                        ]
                    });
                }

                await Guild247.findOneAndUpdate(
                    {
                        guildId: message.guild.id
                    },
                    {
                        guildId: message.guild.id,
                        enabled: true,
                        voiceChannelId,
                        textChannelId:
                            player.textChannelId ||
                            message.channel.id
                    },
                    {
                        upsert: true,
                        new: true
                    }
                );

                player.setData("247", true);
                player.setData(
                    "manualLeave",
                    false
                );

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            "🔒 **24/7 mode enabled.**\n\nI'll stay connected to the voice channel, even after a restart."
                        )
                    ]
                });
            }

            await Guild247.findOneAndUpdate(
                {
                    guildId: message.guild.id
                },
                {
                    enabled: false
                }
            );

            if (player) {
                player.setData("247", false);
                player.setData(
                    "manualLeave",
                    false
                );
            }

            return message.channel.send({
                embeds: [
                    createEmbed(
                        "🔓 **24/7 mode disabled.**"
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ 24/7 command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while changing 24/7 mode."
                    )
                ]
            }).catch(() => {});
        }
    }
};