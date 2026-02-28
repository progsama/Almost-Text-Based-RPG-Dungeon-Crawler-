// 11x5
export const playerModel = [
    [
        "  _/\\_/\\_  ",    // "0: Cat?"
        " / - - - \\ ",
        "(|       |)",
        " \\_ _x_ _/ ",
        "   U   U   "    
    ],
    [
        "    ___    ",
        "   |·_·|   ",      // "1: Stuart"
        "   <[ ]>   ",
        "   // \\\\   ",
        "  _|   |_  "    
    ],
];

// Also set on window for game script compatibility
if (typeof window !== 'undefined') {
    window.playerModel = playerModel;
}

export const playerCombatModel = [
    [
        "  _/\\_/\\_  ",    // "0: Cat?"
        " /  - ~ -\\ ",
        "(|       |)",
        " \\_ __x _/ ",
        "   U   U   "    
    ],
    [
        "     ___   ",
        "    |ò_ó|  ",      // "1: Stuart"
        "  \\¯[ ]¯\\  ",
        "   // \\\\   ",
        "  _|   |_  "    
    ],
];

// Also set on window for game script compatibility
if (typeof window !== 'undefined') {
    window.playerCombatModel = playerCombatModel;
}
