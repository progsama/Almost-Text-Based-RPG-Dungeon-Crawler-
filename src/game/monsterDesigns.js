export const monsterModels = [
    [   // 0 (goblin)
        "  -(*)--   ",
        "  /'( )'\\  ",
        " |  =|=  | ",
        "   /-'-\\   ",
        " _|     |_ "
    ],
    [   // 1 (crawler)
        "           ",
        "   /oo\\    ",
        "(@)o [\\oo\\ ",
        "  _/ |,  o>",
        "           "
    ],
    [   // 2 (hunched) 
        "   ____    ",
        "(o )  \\ \\_ ",
        " |.| .|| | ",
        " (____|/_) ",
        " _||  U||  "
    ],
    [   // 3 (healer goblin)
        "+  -(*)--  ",
        "|_/ '( )'\\/",
        "|    =|=   ",
        "|   /-'-\\  ",
        "| _|     |_"
    ]
    
];

// Also set on window for game script compatibility
if (typeof window !== 'undefined') {
    window.monsterModels = monsterModels;
}