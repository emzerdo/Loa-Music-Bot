const {
    EmbedBuilder
} = require("discord.js");

const Blacklist = require("../models/Blacklist");

function createEmbed(description) {
    return new EmbedBuilder()
        .setColor("#808080")
        .setDescription(description)
        .setFooter({
            text: "Loa"
        });
}

module.exports = {
    name: "blacklist",

    async execute({ client, message, args }) {
        try {
            // ==========================================
            // OWNER ONLY
            // ==========================================

            const ownerId =
                process.env.OWNER_ID;

            if (
                !ownerId ||
                message.author.id !== ownerId
            ) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Only the bot owner can use this command."
                        )
                    ]
                });
            }

            const action =
                args[0]?.toLowerCase();

            // ==========================================
            // LIST
            // ==========================================

            if (action === "list") {
                const users =
                    await Blacklist.find()
                        .sort({
                            addedAt: -1
                        });

                if (!users.length) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "📋 The blacklist is empty."
                            )
                        ]
                    });
                }

                const list = users
                    .map(
                        (user, index) =>
                            `**${index + 1}.** <@${user.userId}> \`(${user.userId})\``
                    )
                    .join("\n");

                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#808080")
                            .setTitle("🚫 Blacklisted Users")
                            .setDescription(list)
                            .setFooter({
                                text: `Total: ${users.length} user(s)`
                            })
                    ]
                });
            }

            // ==========================================
            // REMOVE
            // ==========================================

            if (
                action === "remove" ||
                action === "unblacklist"
            ) {
                const user =
                    message.mentions.users.first();

                const userId =
                    user?.id ||
                    args[1];

                if (!userId) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ Please mention a user.\n\nExample: `>blacklist remove @user`"
                            )
                        ]
                    });
                }

                const result =
                    await Blacklist.findOneAndDelete({
                        userId
                    });

                if (!result) {
                    return message.reply({
                        embeds: [
                            createEmbed(
                                "❌ This user is not blacklisted."
                            )
                        ]
                    });
                }

                return message.channel.send({
                    embeds: [
                        createEmbed(
                            `✅ <@${userId}> has been removed from the blacklist.`
                        )
                    ]
                });
            }

            // ==========================================
            // ADD
            // ==========================================

            const user =
                message.mentions.users.first();

            const userId =
                user?.id ||
                args[0];

            if (!userId) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ Please mention a user.\n\n" +
                            "`>blacklist @user`\n" +
                            "`>blacklist remove @user`\n" +
                            "`>blacklist list`"
                        )
                    ]
                });
            }

            if (userId === client.user.id) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ I can't blacklist myself."
                        )
                    ]
                });
            }

            const existing =
                await Blacklist.findOne({
                    userId
                });

            if (existing) {
                return message.reply({
                    embeds: [
                        createEmbed(
                            "❌ This user is already blacklisted."
                        )
                    ]
                });
            }

            await Blacklist.create({
                userId,
                addedBy: message.author.id
            });

            return message.channel.send({
                embeds: [
                    createEmbed(
                        `🚫 <@${userId}> has been **blacklisted** from using Loa commands.`
                    )
                ]
            });

        } catch (error) {
            console.error(
                "❌ Blacklist command error:",
                error
            );

            await message.reply({
                embeds: [
                    createEmbed(
                        "❌ Something went wrong while managing the blacklist."
                    )
                ]
            }).catch(() => {});
        }
    }
};