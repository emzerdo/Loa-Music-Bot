const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "ping",

    async execute({ client, message }) {
        try {
            const sent = await message.channel.send("🏓 Checking connection...");

            const messageLatency =
                sent.createdTimestamp - message.createdTimestamp;

            const websocketLatency =
                client.ws.ping;

            let status = "🟢 Excellent";

            if (websocketLatency >= 150 && websocketLatency < 300) {
                status = "🟡 Good";
            } else if (websocketLatency >= 300) {
                status = "🔴 Slow";
            }

            const embed = new EmbedBuilder()
                .setColor("#808080")
                .setAuthor({
                    name: "Loa Music • System Status"
                })
                .setTitle("⚡ Connection Check")
                .setDescription(
                    "Everything looks good. Here's the current connection status."
                )
                .addFields(
                    {
                        name: "🤖 Bot Response",
                        value: `\`${messageLatency}ms\``,
                        inline: true
                    },
                    {
                        name: "🌐 WebSocket",
                        value: `\`${websocketLatency}ms\``,
                        inline: true
                    },
                    {
                        name: "📡 Status",
                        value: status,
                        inline: true
                    }
                )
                .addFields({
                    name: "👤 Requested By",
                    value: `${message.author}`,
                    inline: false
                })
                .setFooter({
                    text: "Loa Music • Performance Monitor"
                })
                .setTimestamp();

            await sent.edit({
                content: null,
                embeds: [embed]
            });

        } catch (error) {
            console.error("❌ Ping command error:", error);

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Unable to check the bot's connection."
                        )
                ]
            }).catch(() => {});
        }
    }
};