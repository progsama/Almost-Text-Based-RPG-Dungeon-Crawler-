export const supportItemModels = [
    [   // 0: hp potion
        "  ┌_┐  ",
        " _]¯[_ ",
        "|_   _|",
        " \\|_|/ ",
    ],
    [   // 1: spd potion
        "  _┬_  ",
        "  )_(  ",
        " (»»») ",
        "  )_(  ",
    ],
    [   // 2: Lck potion
        "  ┐T┌  ",
        "  |_|  ",
        " /===\\ ",
        " \\___/ ",
    ],
    [   // 3: Esc crystl
        "  /\\_  ",
        " ┌┴| / ",
        "  \\┬└┐ ",
        "  └\\/  ",
    ],

];
export const weaponModels = [
    [   // 0: bare fist, defaults to bare fists if no weapon equipped
        "  ┌─┬-┬-┐  ",
        " |└_┴_└┌┴┐ ",
        " \\\\  ¯/¯.' ",
        "  │    │   ",
    ],
    [   // 1: small dagger
        "                     ",
        "                     ",
        "                     ",
        "             .´|     ",
        "            //(      ",
        "           / /       ",
        "        __/;(        ",
        "       `)/¯/-'´      ",
        "        /\\/          ",
        "       (_.'          ",
        "                     ",
        "                     ",
        "                     ",
    ],
    [   // 2: sharp sword
        "                .´ | ",
        "               //  / ",
        "              /   /  ",
        "             //  /   ",
        "            //  /    ",
        "           //  /     ",
        "          //  /      ",
        "         //  /       ",
        "     o-.//../        ",
        "       )/¯/--'-o     ",
        "      /\\/            ",
        "    ./\\/             ",
        "   (_ )              ",
    ],
    [   // 3: pointy spear
        "               .´|   ",
        "              // /   ",
        "           _.¦/.'    ",
        "            )'.-`-   ",
        "          ./'/       ",
        "          //'        ",
        "         //          ",
        "        //           ",
        "       //            ",
        "      //             ",
        "     //              ",
        "   .//               ",
        "  :_/                ",
    ],
    [   // 4: chopping axe
        "                     ",
        "           /¯'-_.-´\\ ",
        "          //  / '  ;|",
        "         .'-.-.´  // ",
        "         /\\/   \\.´   ",
        "        /\\/          ",
        "       /\\/           ",
        "      /\\/            ",
        "     /\\/             ",
        "   .'\\/              ",
        "  /' /               ",
        " |  ¦                ",
        " `¯´                 ",
    ]
];
export const armorModels = [
    [   // 0: metal chestplate
        "                     ",
        "                     ",
        "                     ",
        "    .--__  .-._      ",
        "   //¯¦;  `¯¯' \\     ",
        "   || '\\     .  \\    ",
        "   )¯¯¯'|    '  ';   ",
        "  ¦\\   ./  '     |   ",
        "   \\`´_\\._ __. __/   ",
        "    `¯¯ ¯¯ ¯¯¯¯¯     ",
        "                     ",
        "                     ",
        "                     ",
    ],
    [   // 1: heavy metal chestplate
        "                     ",
        "                     ",
        "    .--__  .-._      ",
        "   /`¯¦;  `¯¯' ',    ",
        "  |¦  '\\    `   \\    ",
        "  '\\   '|    '  ';   ",
        "   \\ '._/     ¦  |   ",
        "   |¦  ¯  /   |  /   ",
        "   /`- _     _'-'|,  ",
        "    `'- _¯__¯_.-'´   ",
        "                     ",
        "                     ",
        "                     ",
    ],
];

// Also set on window for game script compatibility
if (typeof window !== 'undefined') {
    window.supportItemModels = supportItemModels;
    window.weaponModels = weaponModels;
    window.armorModels = armorModels;
}