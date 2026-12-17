const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const PREFIX = () => process.env.PREFIX || ">";

const categories = {
    music: {
        name: "Music",
        emoji: "🎵",
        commands: [
            ["247", "Enjoy 24/7 music mode"],
            ["autoplay", "Automatically play another song"],
            ["clear", "Clear music from the queue"],
            ["filter", "Manage audio filter presets"],
            ["join", "Join your voice channel"],
            ["leave", "Leave the voice channel"],
            ["loop", "Loop or unloop the current song"],
            ["lyrics", "Show lyrics for the current song"],
            ["nowplaying", "Show the currently playing song"],
            ["pause", "Pause the current song"],
            ["play", "Play a song"],
            ["previous", "Play the previous song"],
            ["queue", "View the current music queue"],
            ["remove", "Remove a song from the queue"],
            ["replay", "Replay the current song"],
            ["resume", "Resume the paused song"],
            ["seek", "Seek to a position in the song"],
            ["shuffle", "Shuffle the queue"],
            ["skip", "Skip the current song"],
            ["stop", "Stop music and clear the queue"],
            ["volume", "Change the music volume"]
        ]
    },


admin: {
    name: "Admin",
    emoji: "🛡️",
    commands: [
        ["blacklist add", "Add a user to the blacklist"],
        ["blacklist remove", "Remove a user from the blacklist"],
        ["blacklist list", "View all blacklisted users"]
    ]
},

    settings: {
        name: "Settings",
        emoji: "⚙️",
        commands: [
            ["247", "Configure 24/7 mode"],
            ["autoplay", "Configure autoplay"],
            ["filter", "Manage audio filters"],
            ["loop", "Configure loop mode"],
            ["volume", "Configure playback volume"]
        ]
    },

    info: {
        name: "Info",
        emoji: "ℹ️",
        commands: [
            ["help", "Show the help menu"],
            ["ping", "Check bot latency"],
            ["nowplaying", "Show the current song"],
            ["queue", "View the music queue"],
            ["lyrics", "Show song lyrics"]
        ]
    }
};

function makeEmbed(category, page, totalPages) {
    const data = categories[category];

    const perPage = 10;

    const start = page * perPage;

    const commands = data.commands.slice(
        start,
        start + perPage
    );

    let description = "";

    for (const [name, desc] of commands) {
        description +=
            `**${PREFIX()}${name}**\n` +
            `┕ ${desc}\n\n`;
    }

    return new EmbedBuilder()
        .setColor("#808080")
        .setTitle(
            `${data.emoji} ${data.name} Commands — Page ${page + 1}/${totalPages}`
        )
        .setDescription(description.trim())
        .setFooter({
            text: "Loa Music • Use the menu below to explore commands"
        });
}

function makeMenu(userId, selected) {
    return new StringSelectMenuBuilder()
        .setCustomId(`loa_help_menu_${userId}`)
        .setPlaceholder("Select a category")
        .setMinValues(1)
        .setMaxValues(1)
        .addOptions(
            Object.entries(categories).map(
                ([value, data]) => ({
                    label: data.name,
                    value,
                    emoji: data.emoji,
                    default: value === selected
                })
            )
        );
}

function makeButtons(userId, page, totalPages) {
    return new ActionRowBuilder().addComponents(

        new ButtonBuilder()
            .setCustomId(
                `loa_help_previous_${userId}`
            )
            .setEmoji("⬅️")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(page <= 0),

        new ButtonBuilder()
            .setCustomId(
                `loa_help_next_${userId}`
            )
            .setEmoji("➡️")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(page >= totalPages - 1)

    );
}

module.exports = {
    name: "help",

    async execute({ client, message }) {
        try {
            let category = "music";
            let page = 0;

            const perPage = 10;

            const getTotalPages = () => {
                return Math.max(
                    1,
                    Math.ceil(
                        categories[category].commands.length /
                            perPage
                    )
                );
            };

            const buildComponents = () => {
                const totalPages = getTotalPages();

                return [
                    new ActionRowBuilder().addComponents(
                        makeMenu(
                            message.author.id,
                            category
                        )
                    ),

                    makeButtons(
                        message.author.id,
                        page,
                        totalPages
                    )
                ];
            };

            const helpMessage =
                await message.channel.send({
                    embeds: [
                        makeEmbed(
                            category,
                            page,
                            getTotalPages()
                        )
                    ],
                    components: buildComponents()
                });

            const collector =
                helpMessage.createMessageComponentCollector({
                    time: 5 * 60 * 1000
                });

            collector.on(
                "collect",
                async interaction => {

                    // ==================================
                    // ONLY COMMAND USER
                    // ==================================

                    if (
                        interaction.user.id !==
                        message.author.id
                    ) {
                        return interaction.reply({
                            content:
                                "❌ Only the user who opened this help menu can use it.",
                            ephemeral: true
                        });
                    }

                    // ==================================
                    // CATEGORY MENU
                    // ==================================

                    if (
                        interaction.isStringSelectMenu()
                    ) {
                        category =
                            interaction.values[0];

                        page = 0;

                        return interaction.update({
                            embeds: [
                                makeEmbed(
                                    category,
                                    page,
                                    getTotalPages()
                                )
                            ],
                            components:
                                buildComponents()
                        });
                    }

                    // ==================================
                    // PREVIOUS PAGE
                    // ==================================

                    if (
                        interaction.customId.startsWith(
                            "loa_help_previous_"
                        )
                    ) {
                        if (page > 0) {
                            page--;
                        }

                        return interaction.update({
                            embeds: [
                                makeEmbed(
                                    category,
                                    page,
                                    getTotalPages()
                                )
                            ],
                            components:
                                buildComponents()
                        });
                    }

                    // ==================================
                    // NEXT PAGE
                    // ==================================

                    if (
                        interaction.customId.startsWith(
                            "loa_help_next_"
                        )
                    ) {
                        if (
                            page <
                            getTotalPages() - 1
                        ) {
                            page++;
                        }

                        return interaction.update({
                            embeds: [
                                makeEmbed(
                                    category,
                                    page,
                                    getTotalPages()
                                )
                            ],
                            components:
                                buildComponents()
                        });
                    }
                }
            );

            // ==========================================
            // EXPIRE
            // ==========================================

            collector.on(
                "end",
                async () => {
                    try {
                        await helpMessage.edit({
                            components: []
                        });
                    } catch {}
                }
            );

        } catch (error) {
            console.error(
                "❌ Help command error:",
                error
            );

            await message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor("#808080")
                        .setDescription(
                            "❌ Something went wrong while opening the help menu."
                        )
                ]
            }).catch(() => {});
        }
    }
};