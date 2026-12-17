const { EmbedBuilder } = require("discord.js");

function errorEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(`❌ ${description}`);
}

module.exports = {
    name: "loop",

    async execute({ client, message, args }) {
        try {
            const player = client.lavalink.getPlayer(
                message.guild.id
            );

            if (!player) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "There is no active music player."
                        )
                    ]
                });
            }

            const voiceChannel = message.member?.voice?.channel;

            if (!voiceChannel) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "You must be in a voice channel to use this command."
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
                        errorEmbed(
                            "You must be in the same voice channel as the bot."
                        )
                    ]
                });
            }

            const mode = args[0]?.toLowerCase();

            // ==========================================
            // SHOW CURRENT MODE
            // ==========================================

            if (!mode) {
                const currentMode =
                    player.repeatMode || "off";

                const displayMode =
                    currentMode === "track"
                        ? "song"
                        : currentMode;

                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                `🔁 Current loop mode: **${displayMode}**\n\n` +
                                `Use \`>loop off\`, \`>loop song\` or \`>loop queue\`.`
                            )
                            .setFooter({
                                text: "Loa Music"
                            })
                    ]
                });
            }

            // ==========================================
            // CONVERT USER INPUT
            // ==========================================

            let repeatMode;

            if (mode === "off") {
                repeatMode = "off";
            } else if (
                mode === "song" ||
                mode === "track"
            ) {
                repeatMode = "track";
            } else if (mode === "queue") {
                repeatMode = "queue";
            } else {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "Invalid loop mode.\n\nUse `>loop off`, `>loop song` or `>loop queue`."
                        )
                    ]
                });
            }

            // ==========================================
            // SET REPEAT MODE
            // ==========================================

            await player.setRepeatMode(repeatMode);

            // ==========================================
            // SUCCESS MESSAGE
            // ==========================================

            let description;

            if (repeatMode === "off") {
                description = "🔁 Loop disabled.";
            } else if (repeatMode === "track") {
                description = "🔂 Current song will repeat.";
            } else {
                description = "🔁 Queue will repeat.";
            }

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setDescription(description)
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error(
                "❌ Loop command error:",
                error
            );

            await message.reply({
                embeds: [
                    errorEmbed(
                        "Something went wrong while changing the loop mode."
                    )
                ]
            }).catch(() => {});
        }
    }
};