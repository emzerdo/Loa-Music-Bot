const { EmbedBuilder } = require("discord.js");

function errorEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(`❌ ${description}`);
}

module.exports = {
    name: "volume",

    async execute({ client, message, args }) {
        try {
            // ==========================================
            // GET PLAYER
            // ==========================================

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

            // ==========================================
            // VOICE CHANNEL CHECK
            // ==========================================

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

            // ==========================================
            // SHOW CURRENT VOLUME
            // ==========================================

            if (!args.length) {
                const currentVolume = player.volume ?? 75;

                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setDescription(
                                `🔊 Current volume: **${currentVolume}%**`
                            )
                            .setFooter({
                                text: "Loa Music"
                            })
                    ]
                });
            }

            // ==========================================
            // PARSE VOLUME
            // ==========================================

            const volume = Number(args[0]);

            if (!Number.isInteger(volume)) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "Please provide a valid volume number."
                        )
                    ]
                });
            }

            // ==========================================
            // RANGE CHECK
            // ==========================================

            if (volume < 0 || volume > 150) {
                return message.reply({
                    embeds: [
                        errorEmbed(
                            "Volume must be between **0** and **150**."
                        )
                    ]
                });
            }

            // ==========================================
            // SET VOLUME
            // ==========================================

            await player.setVolume(volume);

            // ==========================================
            // SUCCESS
            // ==========================================

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setDescription(
                    `🔊 Volume set to **${volume}%**.`
                )
                .setFooter({
                    text: "Loa Music"
                });

            await message.channel.send({
                embeds: [embed]
            });

        } catch (error) {
            console.error(
                "❌ Volume command error:",
                error
            );

            await message.reply({
                embeds: [
                    errorEmbed(
                        "Something went wrong while changing the volume."
                    )
                ]
            }).catch(() => {});
        }
    }
};