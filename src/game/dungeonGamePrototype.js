// Import game assets
import { playerModel, playerCombatModel } from './playerDesigns.js';
import { supportItemModels, weaponModels, armorModels } from './itemModels.js';
import { monsterModels } from './monsterDesigns.js';
import { roomLength, roomWidth, roomModels, doorRoomModels, closedDoorRoomModels } from './mapRoomDesigns.js';
import { bossRoomLength, bossRoomWidth, bossModels, bossDefeatedModels, bossMonsterModels } from './bossRoomDesigns.js';

// Set all imports on window for global access
if (typeof window !== 'undefined') {
    window.playerModel = playerModel;
    window.playerCombatModel = playerCombatModel;
    window.supportItemModels = supportItemModels;
    window.weaponModels = weaponModels;
    window.armorModels = armorModels;
    window.monsterModels = monsterModels;
    window.roomLength = roomLength;
    window.roomWidth = roomWidth;
    window.roomModels = roomModels;
    window.doorRoomModels = doorRoomModels;
    window.closedDoorRoomModels = closedDoorRoomModels;
    window.bossRoomLength = bossRoomLength;
    window.bossRoomWidth = bossRoomWidth;
    window.bossModels = bossModels;
    window.bossDefeatedModels = bossDefeatedModels;
    window.bossMonsterModels = bossMonsterModels;
}

// DOM elements - will be initialized when game starts
let mapContainer;
let map;
let gameContainer;
let HUD;

function dungeonMapBorderSize() {
    if (!gameContainer || !HUD) return;
    gameContainer.style.height = window.innerHeight - HUD.offsetHeight - 10-20-10 +"px";
    if (typeof renderMap === 'function') {
        renderMap();
    }
}

// Game initialization function - callable from Vue
function initGame() {
    console.log('initGame called - resetting game state');
    
    // Reset ALL game state variables
    dungeonMap = [];
    if (typeof window !== 'undefined') {
        window.dungeonMap = [];
    }
    if (window.monsterArray) window.monsterArray = [];
    if (window.chestsArray) window.chestsArray = [];
    freeze = false;
    gameover = false;
    bossFight = false;
    doorRoomNum = 0;
    doorRoomNumOld = 0;
    portalCounter = 0;
    playerCoinsEarned = 0;
    playerExpEarned = 0;
    monstersDefeatedCount = 0;
    floorLevel = 0;
    
    // Get DOM elements
    mapContainer = document.getElementById("dungeonMapContainer");
    map = document.getElementById("dungeonMap");
    gameContainer = document.getElementById("narrator-game-backpack");
    HUD = document.getElementById("HUD");
    
    console.log('DOM elements:', {
        mapContainer: !!mapContainer,
        map: !!map,
        gameContainer: !!gameContainer,
        HUD: !!HUD
    });
    
    if (!mapContainer || !map || !gameContainer || !HUD) {
        console.error('Game DOM elements not found');
        console.error('Missing:', {
            mapContainer: !mapContainer,
            map: !map,
            gameContainer: !gameContainer,
            HUD: !HUD
        });
        return;
    }
    
    // Clear existing map content completely
    if (map) {
        map.innerHTML = '';
    }
    
    // Reset map dimensions
    dungeonMapLength = 0;
    dungeonMapWidth = 0;
    dungeonMapHalfLength = 0;
    dungeonMapHalfWidth = 0;
    
    // Initialize game
    // Use window.players if available, otherwise use local players
    const gamePlayers = window.players || players;
    
    console.log('Game players:', gamePlayers);
    console.log('roomWidth:', roomWidth, 'numOfRows:', numOfRows);
    console.log('generateFloor function:', typeof generateFloor);
    
    if (gamePlayers && gamePlayers[0]) {
        const playerHPEl = document.getElementsByClassName("playerHP")[0];
        if (playerHPEl) {
            playerHPEl.className = "player" + gamePlayers[0].num + "HP";
        }
        const playerHPBarEl = document.getElementById("playerHPBar");
        if (playerHPBarEl) {
            playerHPBarEl.id = "player" + gamePlayers[0].num + "HPBar";
        }

        // set player spawn
        playerX = 6; 
        playerY = 6 + roomWidth * (numOfRows - 1) / 2;
        playerYBuffer = playerY;
        playerXOld = playerX;
        playerYOld = playerY;
        
        // Also set on window
        if (typeof window !== 'undefined') {
            window.playerX = playerX;
            window.playerY = playerY;
            window.playerYBuffer = playerYBuffer;
            window.playerXOld = playerXOld;
            window.playerYOld = playerYOld;
        }

        if (typeof generateFloor === 'function') {
            console.log('Calling generateFloor...');
            console.log('dungeonMap before generateFloor:', dungeonMap.length);
            try {
                generateFloor(true);
                console.log('generateFloor completed');
                console.log('dungeonMap after generateFloor:', dungeonMap.length);
                // Force initial render
                if (typeof renderMap === 'function') {
                    setTimeout(() => {
                        console.log('Calling renderMap after generateFloor...');
                        renderMap();
                    }, 100);
                }
            } catch (error) {
                console.error('Error in generateFloor:', error);
                console.error('Stack:', error.stack);
            }
        } else {
            console.error('generateFloor is not a function, type:', typeof generateFloor);
        }

        if (typeof updateHPBar === 'function') {
            updateHPBar(gamePlayers[0].num);
        }
        if (typeof updateFloorCount === 'function') {
            updateFloorCount();
        }

        //set player profile picture to match chosen character
        const profilePic = document.getElementById("profilePic");
        if (profilePic && playerModel && gamePlayers[0].characterModel !== undefined) {
            profilePic.innerHTML = '';
            playerModel[gamePlayers[0].characterModel].forEach(element => {
                const pre = document.createElement("pre");
                pre.innerText = element;
                profilePic.appendChild(pre);
            });
        }
        
        // set username to player username
        const playerNameEl = document.getElementById("playerName");
        if (playerNameEl) playerNameEl.innerText = gamePlayers[0].username;
        
        const playerWeaponEl = document.getElementById("playerWeapon");
        if (playerWeaponEl) playerWeaponEl.innerText = gamePlayers[0].equippedWeapon || 'Bare Fists';
        
        const playerArmourEl = document.getElementById("playerArmour");
        if (playerArmourEl) playerArmourEl.innerText = gamePlayers[0].equippedArmor || 'None';
        
        // set player coin and exp count
        const coinsEarnedEl = document.getElementById("coinsEarnedCount");
        if (coinsEarnedEl) coinsEarnedEl.innerText = playerCoinsEarned || 0;
        
        const playerCoinEl = document.getElementById("playerCoinCount");
        if (playerCoinEl) playerCoinEl.innerText = gamePlayers[0].coin || 0;
        
        const expEarnedEl = document.getElementById("expEarnedCount");
        if (expEarnedEl) expEarnedEl.innerText = playerExpEarned || 0;
        
        const playerExpEl = document.getElementById("playerExpCount");
        if (playerExpEl) playerExpEl.innerText = gamePlayers[0].exp || 0;

        if (typeof buildInventoryBarAndBackpack === 'function') {
            buildInventoryBarAndBackpack();
        }
        
        // Set up resize handler
        window.addEventListener("resize", dungeonMapBorderSize);
        dungeonMapBorderSize(); // Call once to set initial size
        
        // Start the game loop
        if (typeof startGameLoop === 'function') {
            startGameLoop();
            console.log('Game loop started');
        } else {
            console.warn('startGameLoop function not found');
        }
    } else {
        console.error('No players found for game initialization');
    }
}

// Export initGame function and make it available on window
if (typeof window !== 'undefined') {
    window.initGame = initGame;
    window.dungeonMapBorderSize = dungeonMapBorderSize;
}

// Keep window.onload for backwards compatibility, but it won't fire in Vue
window.onload = initGame;


// let dungeonMap = [
//     "======================== ========================",
//     "|                          |             P c    |",
//     "|           cMcM           |                    |",
//     "|            P             |       _t -_        |",
//     "|                          ========s    ========|",
//     "|            |             =======e     ========|",
//     "             |         ! !       t               ",
//     "                                                 ",
//     "             |         ! !                       ",
//     "|            |                                  |",
//     "|            |                          P       |",
//     "=============|      c M                         |",
//     "=============|                                  |",
//     ".............=========== ========================",
//     ".............=========== ========================"
// ];
// let dungeonMap = [
//     "▓▓▓▓▓▓▓test-map▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓                             ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                           ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                             ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                           ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                             ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                           ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                             ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                           ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                                                                                                       ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                                                                                                       ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                                                                                                       ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                                                                                                       ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                             █                  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                          ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓",
//     "▓                             ▓                  ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                          ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓                             ▓                  ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                          ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓█     █▓▓▓▓▓▓▓▓▓▓▓▓                  ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                                                                                                              ▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓█     █▓▓▓▓▓▓▓▓▓▓▓▓                  ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                                                                                                              ▓",
//     "▓                                                ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                                                                                                              ▓",
//     "▓                                                ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                                                                                                              ▓",
//     "▓                                                ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓█      █▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                                              ▓",
//     "▓                                                ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                          ▓                    ▓                                                              ▓",
//     "▓                                                ▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓                          ▓                    ▓                                                              ▓",
//     "▓                  ▓▓▓▓▓▓▓▓▓▓▓▓                  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                          ▓                    ▓                                                              ▓",
//     "▓                  ▓▓▓▓▓▓▓▓▓▓▓▓                  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                          ▓▓▓▓▓▓▓█      █▓▓▓▓▓▓▓                                                              ▓",
//     "▓                             ▓                                              █            ▓             ▓▓▓▓▓▓▓█      █▓▓▓▓▓▓▓                           ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓                             ▓                                                           ▓                                  █                           ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓                             ▓                                                                                                                                                             ▓",
//     "▓                             ▓                                                           ▓                                                                                                 ▓",
//     "▓                             ▓                                              █            ▓                                                                                                 ▓",
//     "▓                             ▓                                              ▓            ▓                                  █                                                              ▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                  ▓                                                              ▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                  ▓                                                              ▓",
//     "▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓▓▓▓▓▓▓▓▓▓█      █▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                                              ▓",
//     "▓▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▓▓▓▓▓▓▓▓▓▓█      █▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                                              ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓                                                                                                                                                                                           ▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
//     "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓"
// ];


// min map length: ########...............................................................................................########################### (129 chars) (needs to be odd or else filler breaks)
let dungeonMap = [];
// to set the number of rooms in the map
const numOfRows = 5; // note: min 3, or else too small and can see the map cutoff
const numOfCols = 5; // note: must be odd and min 5 or else too small

// Set on window for global access
if (typeof window !== 'undefined') {
    window.numOfRows = numOfRows;
    window.numOfCols = numOfCols;
}
// to keep door rooms consistent when moving trhough floors
let doorRoomNum = 0;    // keep track of room position
let doorRoomNumOld = 0;
let doorRoomModel = 0;  // keep track of room model
let doorRoomModelOld = 0;
let bossRoomModel = 0;  // keep track of boss room model
let fromBossRoom = false;   // keep track of if previous floor was boss floor
// to keep track of when portal spawns
let portalCounter = 0;

// coords to spawn player
let playerX = 1;  // 14,6 top left, 86,34 bottom right (for 3x3)
let playerY = 1;
let playerYBuffer = playerY;
// keep track of player's previous coords to update map properly
let playerXOld = playerX;
let playerYOld = playerY;
// player character symbol
let playerCh = "►";
// to control player movements
const playerMovements = {
    up: false,
    down: false,
    right: false,
    left: false
};

// temporary hardcoded player data - initialize on window if not already set
if (typeof window !== 'undefined' && !window.players) {
    window.players = [
        {
            num: 0,  // player number during the multiplayer
            characterModel: 0,
            username: "Player",
            equippedWeapon: "Bare Fists",
            equippedArmor: "none",
            hp: 100,
            hpMax: 100,
            armor: 20,      // percentage of damage blocked
            atk: 69,        // depends on weapon, assume player using sword
            crit: 20,       // depends on weapon
            baseCrit: 20,   // for reseting crit after using potion
            accu: 75,       // depends on weapon
            baseAccu: 75,   // for reseting accu after using potion
            cd: 0.7,        // depends on weapon (note: under 0.395 breaks)
            baseCd: 0.7,    // for reseting cd after using potion
            exp: 0,
            coin: 0,
            backpack: [
                {
                    itemId: 0,  // actual item id 
                    item: "Health Potion",
                    remaining: 4,
                    total: 4,
                    inCooldown: false
                },
                {
                    itemId: 1,
                    item: "Speed Potion",
                    remaining: 2,
                    total: 2,
                    inCooldown: false
                },
                {
                    itemId: 2,
                    item: "Luck Potion",
                    remaining: 2,
                    total: 2,
                    inCooldown: false
                },
                {
                    itemId: 3,
                    item: "Escape Crystal",
                    remaining: 1,
                    total: 1,
                    inCooldown: false
                }
            ]
        }
    ];
    window.numberOfPlayers = window.players.length;
}

// Use window.players if available, otherwise create local
let players = window?.players || [];
let numberOfPlayers = players.length;


//dungeon map dimensions
let dungeonMapLength = 0;
let dungeonMapWidth = 0;
let dungeonMapHalfLength = 0;
let dungeonMapHalfWidth = 0;

// to stop the game when there is a popup (combat, chest, portal)
let freeze = false;
// to prevent any actions after gameover
let gameover = false;
// to track if in boss fight to alter the monster detection method that would start the fight when it is boss fight
let bossFight = false;

// keep track of floor level
let floorLevel = window?.floorLevel ?? 0;
// stores number of monsters defeated in current expedition
let monstersDefeatedCount = window?.monstersDefeatedCount ?? 0;
// stores amount of coins earned in current expedition
let playerCoinsEarned = window?.playerCoinsEarned ?? 0;
// stores amount of exp earned in current expedition
let playerExpEarned = window?.playerExpEarned ?? 0;

// Set on window for global access
if (typeof window !== 'undefined') {
    window.floorLevel = floorLevel;
    window.monstersDefeatedCount = monstersDefeatedCount;
    window.playerCoinsEarned = playerCoinsEarned;
    window.playerExpEarned = playerExpEarned;
}

// stores coords of closest monster
let closestMonsterCoords = [0,0];
// stores coords of closest chest
let closestChestCoords = [0,0];

// procedurally generate map/floor
function generateDungeonMap(isFirst) {
    dungeonMap.length = 0;  // clear previous dungeon map before generate new

    // 0. set up arrays to keep track of colour
    let colourArrays = [    // keep track of which rooms in which colour, each inner array represent a different colour
        // [0], [1], [2], [3], [4],  // e.g. assuming 5x5 then 25 rooms
        // [5], [6], [7], [8], [9],
        // [10],[11],[12],[13],[14],
        // [15],[16],[17],[18],[19],
        // [20],[21],[22],[23],[24],
    ];
    let myColour = [ // keep track of what colour the current room is
        // 0, 1, 2, 3, 4,       // e.g. assuming 5x5 then 25 rooms
        // 5, 6, 7, 8, 9,
        // 10,11,12,13,14,
        // 15,16,17,18,19,
        // 20,21,22,23,24
    ]
    for (let i = 0; i < numOfCols*numOfRows; i++) {
        colourArrays.push([i]);
        myColour.push(i)
    }

    // 1. randomly select all the room designs and save into an array
    let rooms = [];
    // [   // e.g. assuming 5x5 then 25 rooms, the number represnets which room model design it has
    //     0,0,0,0,0,
    //     0,0,0,0,0,
    //     0,0,0,0,0,
    //     0,0,0,0,0,
    //     0,0,0,0,0
    // ]

    // 2. select and modify the codes of the rooms and save into an array
    //    note: code [_,_,_,_] (NESW), 0 = no hole (solid wall), 1 = has hole (doorway)
    // - completed in 2 passes
    let roomCodes = [];

    // first pass
    for (let i = 0; i < numOfCols*numOfRows; i++) {
        console.log("room i: "+i) 
        // 1.
        rooms.push(Math.floor(Math.random() * roomModels.length));
        
        // 2.1.
        let code = [0,0,0,0];

        if (i != 0) {   // dont need to check the following if room is top left room (first room) since it wont have a north or west neigbour
            if (roomCodes[i-1][1] == 1) {   // if west neigbour room connect towards current room
                code[3] = 1; // open west wall
            }
            if (i >= numOfCols) {   // if not top row (since top row wont have north neighbor)
                if (roomCodes[i-numOfCols][2] == 1) {   // if north neigbour room connect towards current room
                    code[0] = 1; // open north wall
                }
            }    
        }

        if (i == numOfCols*numOfRows-2) {   // if room is room before the last room (before bottom right room)
            if (roomCodes[i-(numOfCols-1)][2] == 0) {   // only potentialy open east wall if room above last room did not open its south wall
                code[1] = Math.floor(Math.random() * 2);   // potentially open east wall
            
                if (code[0] == 0 && code[3] == 0) { // if all openings (N,W) closed (S closed by default since bottom row), open 1(E)
                    code[1] = 1;
                }
                if (code[1] == 1) { // if east wall open
                    // make east room same colour as current room
                    inheritColour(i,"E");
                }
            }
        }
        else if (i != numOfCols*numOfRows-1) { // if room is not bottom right room (last room)

            if ((i+1)%(numOfCols) == 0) {  // if room is adjaccent to right wall
                if (code[0] == 1 || code[3] == 1) {  // if at least one of north or west wall opened
                    code[2] = Math.floor(Math.random() * 2); // potentially close south wall 
                    // if closed towards south room
                    if (code[2] == 1) { 
                        // make south room same colour as current room
                        inheritColour(i,"S");
                    }
                } 
            }
            else if (i >= numOfCols*numOfRows-numOfCols) {  // if room is bottom row
                code[1] = Math.floor(Math.random() * 2);   // potentially close east wall
                
                if (code[0] == 0 && code[3] == 0) { // if all openings (N,W) closed (S closed by default since bottom row), open 1(E)
                    code[1] = 1;
                }
                if (code[1] == 1) { // if east wall closed
                    // make east room same colour as current room
                    inheritColour(i,"E");
                }
            }
            else {
                code[1] = Math.floor(Math.random() * 2);    // potentially close east wall
                code[2] = Math.floor(Math.random() * 2);    // potentially close south wall
                
                // if all openings (N,E,S,W) closed, randomly re-open 1(E) or 2(S)
                if (code[0] == 0 && code[1] == 0 && code[2] == 0 && code[3] == 0) { 
                    code[Math.floor(Math.random() * 2)+1] = 1;
                }

                if (code[1] == 1) { // if east wall closed
                    // make east room same colour as current room
                    inheritColour(i,"E");
                }
                if (code[2] == 1) { // if south wall closed
                    // make south room same colour as current room
                    inheritColour(i,"S");
                }    
            }

        }
        // for testing on 3x3 map
        // console.log("first pass: colour0: " + colourArrays[0])
        // console.log("first pass: colour1: " + colourArrays[1])
        // console.log("first pass: colour2: " + colourArrays[2])
        // console.log("first pass: colour3: " + colourArrays[3])
        // console.log("first pass: colour4: " + colourArrays[4])
        // console.log("first pass: colour5: " + colourArrays[5])
        // console.log("first pass: colour6: " + colourArrays[6])
        // console.log("first pass: colour7: " + colourArrays[7])
        // console.log("first pass: colour8: " + colourArrays[8])

        // console.log("first pass: myColour: " + myColour)
        
        roomCodes.push(code)
    }
    
    // 2.3. second pass
    for (let i = 0; i < numOfCols*numOfRows-1; i++) { // -1 because dont need to check last room
        // console.log("second pass: i "+i)
        if (i >= numOfCols*numOfRows-numOfCols) {  // if room is bottom row
            let eastRoomColour = myColour[i+1];
            if (eastRoomColour != myColour[i]) {
                inheritColour(i, "E");
                roomCodes[i][1] = 1;
                roomCodes[i+1][3] = 1;
            }
        }
        else if ((i+1)%(numOfCols) == 0) {  // if room is adjacent to right wall
            let southRoomColour = myColour[i+numOfCols];
            if (southRoomColour != myColour[i]) {
                inheritColour(i, "S");
                roomCodes[i][2] = 1;
                roomCodes[i+numOfCols][0] = 1;
            }
        }
        else {
            let eastRoomColour = myColour[i+1];
            let southRoomColour = myColour[i+numOfCols];
        
            if (eastRoomColour != myColour[i]) {
                inheritColour(i, "E");
                roomCodes[i][1] = 1;
                roomCodes[i+1][3] = 1;
            }
            else if (southRoomColour != myColour[i]) {
                inheritColour(i, "S");
                roomCodes[i][2] = 1;
                roomCodes[i+numOfCols][0] = 1;
            }     
            
        }
        // for testing on 3x3 map
        // console.log("second pass: colour0: " + colourArrays[0])
        // console.log("second pass: colour1: " + colourArrays[1])
        // console.log("second pass: colour2: " + colourArrays[2])
        // console.log("second pass: colour3: " + colourArrays[3])
        // console.log("second pass: colour4: " + colourArrays[4])
        // console.log("second pass: colour5: " + colourArrays[5])
        // console.log("second pass: colour6: " + colourArrays[6])
        // console.log("second pass: colour7: " + colourArrays[7])
        // console.log("second pass: colour8: " + colourArrays[8])
        

        if (colourArrays[myColour[i]].length == numOfCols*numOfRows) {
            console.log("i: "+i+" , second pass done early")
            break;
        }
    }

    // 2.4. randomly make one of the rooms a "door room"
    // note: 999 = door room, 1000 = previous door room
    if (isFirst) {
        doorRoomNum = Math.floor(Math.random()*rooms.length);
    }
    else {  // if not first floor of dungeon, create a closedDoorRoom at location of previous door room in previous floor
        if (fromBossRoom) {
            // set door room to be 3rd room of first col
            doorRoomNumOld = 14;
            // reset player spawn to 3rd room of first col
            let bossFloorLength = roomLength+bossRoomLength+roomLength;
            let mapLeftRightOffset = (numOfCols*roomLength - bossFloorLength)/2;
            playerX = playerX-bossRoomLength-roomLength-mapLeftRightOffset + (roomLength*4); 
            playerY = (playerY%roomWidth) + +roomWidth*(numOfRows-1)/2;
            playerYBuffer = playerY;
            playerXOld = playerX;
            playerYOld = playerY;
            
            fromBossRoom = false;
        }
        else {
            doorRoomNumOld = doorRoomNum;
        }
        doorRoomModelOld = doorRoomModel;
        rooms[doorRoomNumOld] = 1000;
        doorRoomNum = Math.floor(Math.random()*rooms.length);
        if (doorRoomNum == doorRoomNumOld) {
            if (doorRoomNum == rooms.length-1) {
                doorRoomNum--;
            }
            else {
                doorRoomNum++;    
            }
        }
        playerCh = "▼";
    }
    rooms[doorRoomNum] = 999;
    
    doorRoomModel = Math.floor(Math.random() * doorRoomModels.length);

    // 3. add rooms to map (by "scanning" each room top to bottom)
    let mapRowCount = 0; 
    let roomRowCount = 0;
    for (let i = 0; i < numOfRows*roomWidth; i++) { // num of rooms on y-axis(num of rows)
        let row = ""
        for (let j = 0; j < numOfCols; j++) {   // num of rooms on x-axis(num of columns)
            // 3.1. get the room section that is about to be added
            let roomSection;
            if (rooms[j+mapRowCount] == 999) {
                roomSection = doorRoomModels[doorRoomModel][roomRowCount];
            }
            else if (rooms[j+mapRowCount] == 1000) {
                roomSection = closedDoorRoomModels[doorRoomModelOld][roomRowCount];
            }
            else {
                roomSection = roomModels[rooms[j+mapRowCount]][roomRowCount];
            }
            
            // 3.2. modify room section according to code
            if (roomRowCount == 0 && roomCodes[j+mapRowCount][0] == 0) {
                roomSection = roomSection.replace(/\s/g, "▓");
            }
            else if (roomRowCount > 0 && roomRowCount < roomWidth-1) {
                if (roomCodes[j+mapRowCount][1] == 0) {
                    // console.log("room replace side: "+(j+mapRowCount ))
                    roomSection = roomSection.replace(/\s$/, "▓");
                }
                if (roomCodes[j+mapRowCount][3] == 0) {
                    roomSection = roomSection.replace(/^\s/, "▓"); 
                }
            }
            else if (roomRowCount == roomWidth-1 && roomCodes[j+mapRowCount][2] == 0) {
                roomSection = roomSection.replace(/\s/g, "▓");    
            }

            // 3.3. add in the room section
            row += roomSection;
            // console.log(row)
        }
        dungeonMap.push(row);
        
            if (i > 0 && (i+1)%roomWidth == 0 ) {
                mapRowCount += numOfCols;
                roomRowCount = 0;
                // console.log("next row")
            }
            else {
               roomRowCount++; 
            }    
         
        // console.log("i: " + i);
    }

    // 4. insert bottom wall to map end
    let bottomWall = "";
    for (let i = 0; i < numOfCols*roomLength; i++) {
        bottomWall += "▓";
        // console.log(bottomWall)
    }
    dungeonMap.push(bottomWall);

    // 5. update map dimensions
    dungeonMapLength = dungeonMap[0].length;
    dungeonMapWidth = dungeonMap.length;
    dungeonMapHalfLength = (dungeonMap[0].length-1)/2;
    dungeonMapHalfWidth = (dungeonMap.length-1)/2;

    // a nested helper function that is used in room generation algorithm
    function inheritColour(i, ES) {
        // console.log("inheritcolour i: "+i+", ES: "+ES)
        let incr = 0;
        if (ES === "E") {
            incr = 1;
        }
        else if (ES === "S") {
            incr = numOfCols;
        }

        let target = myColour[i+incr];
        let length = colourArrays[target].length;

        for (let j = 0; j < length; j++) {  
            // console.log("target before pop: "+colourArrays[target])
            let room = colourArrays[target].pop();
            colourArrays[myColour[i]].push(room);
            myColour[room] = myColour[i];
            // console.log("room pop: "+room)
            // console.log("target after pop: "+colourArrays[target])
        }
        
    }
}

// stores an array of monster objects
// [  
//    {
//      id: int,
//      monsters:[ {hp, hpMax, atk, isHealer, type}, {hp,...}, ...],
//      coords: [x,y],
//      engaged: bool
//    },
//    {...}, ...
// ]
let bossMonster = {
    id: 0,
    monsters:[ {hp:10, hpMax:10, atk:10, isHealer:false, type:-1} ],
    coords: [0,0],
    engaged: false
}; 
function generateBossRoom(isBossDefeated) {
    dungeonMap.length = 0;  // clear dungeon map before generate new
    narratorMessage("A large room stands before you...")

    let bossFloorLength = roomLength+bossRoomLength+roomLength;
    let mapTopBottomOffset = (numOfRows*roomWidth+1 - (bossRoomWidth+1))/2;
    let mapLeftRightOffset = (numOfCols*roomLength - bossFloorLength)/2;
    console.log("mapLeftRightOffset: "+mapLeftRightOffset);
    let sideOffsets = "";
    for (let j = 0; j < mapLeftRightOffset; j++) {  // offset left side
        sideOffsets += "░"
    };
    let topBottomOffsets = "";
    topBottomOffsets += sideOffsets;
    for (let j = 0; j < bossFloorLength; j++) {
        topBottomOffsets += "░"
    };
    topBottomOffsets += sideOffsets;

    // randomly select a boss room
    let bossRoom;
    if (isBossDefeated) { 
        bossRoom = bossDefeatedModels[bossRoomModel]; // currently only one model
    }
    else {
        bossRoomModel = Math.floor(Math.random() * bossModels.length)
        bossRoom = bossModels[bossRoomModel]; // currently only one model

        //set boss stats
        bossMonster.monsters[0].hp = Math.floor(Math.random() * 3 + 1)*30 + floorLevel*25;
        bossMonster.monsters[0].hpMax = bossMonster.monsters[0].hp;
        bossMonster.monsters[0].atk = Math.floor(Math.random() * (45-30+1) + 30) + floorLevel;
        bossMonster.monsters[0].type = Math.floor(Math.random() * bossMonsterModels.length)
        console.log("CCCC");

        // set player spawn
        // console.log("playerX: "+playerX+"\nplayerX normalised: "+(playerX%roomLength));
        // console.log("playerY: "+playerY+"\nplayerY normalised: "+(playerY%roomWidth));
        playerX = (playerX%roomLength) + mapLeftRightOffset; 
        playerY = (playerY%roomWidth) + mapTopBottomOffset + 7;
        playerYBuffer = playerY;
        playerXOld = playerX;
        playerYOld = playerY;
        playerCh = "▼";
        // console.log("playerX new: "+playerX);
        // console.log("playerY new: "+playerY);

        // update old door room model to match previous
        doorRoomModelOld = doorRoomModel;
        // doorRoomModel = Math.floor(Math.random() * doorRoomModels.length);
        doorRoomModel = 2;
        // console.log("door model: "+doorRoomModelOld);
    } 

    // offsets to connect the door room to boss room
    let doorRoomTopOffset = 7; 
    let doorRoomBottomOffset = 21
    // build boss room
    for (let i = 0; i < mapTopBottomOffset; i++) {
        dungeonMap.push(topBottomOffsets); 
    }
    for (let i = 0; i < bossRoomWidth; i++) {
        let row = "";
        row += sideOffsets;
        if (i < doorRoomTopOffset || i > doorRoomBottomOffset) { // entrance door room (left room)
            for (let j = 0; j < roomLength; j++) {
                row += "░";
            }    
        }
        else {
            if (i == 21) {  // bottom wall for door room
                for (let j = 0; j < roomLength; j++) {  // entrance door room (left room)
                    row += "▓";
                } 
            }
            else {
                let roomRowCount = i-doorRoomTopOffset;
                let roomSection = closedDoorRoomModels[doorRoomModelOld][roomRowCount];
                if (roomRowCount == 0) {
                    roomSection = roomSection.replace(/\s/g, "▓");
                }
                else if (roomRowCount > 0 && roomRowCount < roomWidth-1) {
                    roomSection = roomSection.replace(/^\s/, "▓"); 
                }
                else if (roomRowCount == roomWidth-1) {
                    roomSection = roomSection.replace(/\s/g, "▓");    
                }
                row += roomSection;
            }
        }
        row += bossRoom[i];
        if (i < doorRoomTopOffset || i > doorRoomBottomOffset) { // exit door room (right room)
            for (let j = 0; j < roomLength; j++) {
                row += "░";
            }    
        }
        else {
            if (i == 21) {  // bottom wall for door room
                for (let j = 0; j < roomLength; j++) {  // exit door room (right room)
                    row += "▓";
                } 
            }
            else {
                let roomRowCount = i-doorRoomTopOffset;
                let roomSection = doorRoomModels[doorRoomModel][roomRowCount];
                if (roomRowCount == 0) {
                    roomSection = roomSection.replace(/\s/g, "▓");
                }
                else if (roomRowCount > 0 && roomRowCount < roomWidth-1) {
                    roomSection = roomSection.replace(/\s$/, "▓");
                }
                else if (roomRowCount == roomWidth-1) {
                    roomSection = roomSection.replace(/\s/g, "▓");    
                }
                row += roomSection;
            }
        }
        row += sideOffsets;
        console.log("rowlength: "+row.length)
        dungeonMap.push(row);
    }
    let bottomWall = "";
    bottomWall += sideOffsets;
    for (let i = 0; i < bossFloorLength; i++) {
        if (i < roomLength || i >= roomLength+bossRoomLength) {
            bottomWall += "░";
        }
        else {
           bottomWall += "▓"; 
        }   
    }
    bottomWall += sideOffsets;
    dungeonMap.push(bottomWall); 

    for (let i = 0; i < mapTopBottomOffset; i++) {
        dungeonMap.push(topBottomOffsets); 
    }

    // update map dimensions
    dungeonMapLength = dungeonMap[0].length;
    dungeonMapWidth = dungeonMap.length;
    dungeonMapHalfLength = (dungeonMap[0].length-1)/2;
    dungeonMapHalfWidth = (dungeonMap.length-1)/2;
    console.log("dungeonMapLength: "+dungeonMapLength);
    console.log("dungeonMapWidth: "+dungeonMapWidth);
    console.log("dungeonMapHalfLength: "+dungeonMapHalfLength);
    console.log("dungeonMapHalfWidth: "+dungeonMapHalfWidth);
}




// stores an array of monster objects
// [  
//    {
//      id: int,
//      monsters:[ {hp, hpMax, atk, isHealer, type}, {hp,...}, ...],
//      coords: [x,y],
//      engaged: bool
//    },
//    {...}, ...
// ]
let monsterArray = []; 
// runs once during floor generation and spawns random number of monsters in the in random locations of the floor
function spawnMonsters() {
    monsterArray.length = 0; // clear any previous monsters before generate new
    
    let numOfMonsters = Math.floor(Math.random() * (20 - 10 + 1)) + 10;
    for (let i = 0; i < numOfMonsters; i++) {
        // spawn 1-3 monsters
        let range = 10;
        if (floorLevel == 0) {  // cap it at max 2 monsters when floor level 1
            range = 8;
        }
        let monsterAmount = Math.floor(Math.random() * range) + 1;
        if (monsterAmount >= 1 && monsterAmount <= 5) {         // 1 monster (50%)
            monsterArray[i] = {
                id: i,
                monsters: [createMonster(false)],
                coords: randomCoord(false),
                engaged: false
            };
        }
        else if (monsterAmount >= 6 && monsterAmount <= 8) {    // 2 monsters (30%)
            monsterArray[i] = {
                id: i,
                monsters: [createMonster(false),createMonster(false)],
                coords: randomCoord(false),
                engaged: false
            };
        }
        else {                                                  // 3 monsters (20%)
            // if 3, one monster has 50% to be healer
            let isHealer = false;
            if (floorLevel >= 2) {  // healer only has chance to appear on floor levels 3 and higher
                isHealer = (Math.floor(Math.random() * 2) + 1) > 1 ? true : false;    
            }
            monsterArray[i] = {
                id: i,
                monsters: [createMonster(isHealer), createMonster(false), createMonster(false)],
                coords: randomCoord(false),
                engaged: false
            };
        }
        //place monster (●) in map
        placeAt(monsterArray[i].coords[0],monsterArray[i].coords[1], "●");
    }
    // console.log(monsterArray.length);
}

// returns monster object
function createMonster(isHealer) {
    let obj = {
        hp: 0,
        hpMax: 0,
        atk: 0,     // atk attribute will be used for heals if isHealer
        isHealer: isHealer,
        type: 0     // type to know which monster design it is using (4 designs: 0,1,2, and 3 (healer) )
    };

    if (isHealer) {
        let hp = Math.floor(Math.random() * (60 - 45 + 1)) + 45 + 5*(floorLevel); // 45-60 HP + increase by 5 per floor
        obj.hp = hp;
        obj.hpMax = hp;
        obj.type = 3;
    }
    else {
        let hp = Math.floor(Math.random() * (50 - 35 + 1)) + 35 + 5*(floorLevel); // 35-50 HP + increase by 5 per floor
        obj.hp = hp;
        obj.hpMax = hp;
        obj.type = Math.floor(Math.random() * (2 - 0 + 1)) + 0;     // 0-2 inclusive
    }
    obj.atk = Math.floor(Math.random() * (15 - 5 + 1)) + 5 + 2*(floorLevel);  // 5-15 atk + increase by 2 per floor

    obj.isHealer = isHealer;
    return obj;
}

// stores an array of chest objects
// [  
//    {
//      id: int,
//      items:[ {item, amount, itemNum}, {item,...}, ...],  itemNum is for making persistent chest layout
//      coords: [x,y],
//      opened: bool
//    },
//    {...}, ...
// ]
let chestsArray = [];
// runs once during floor generation and spawns random number of chests in the in random locations of the floor
function spawnChests() {
    chestsArray.length = 0; // clear any previous chests before generate new

    let numOfChests = Math.floor(Math.random() * (7 - 4 + 1)) + 4; // 4-7 chests
    for (let i = 0; i < numOfChests; i++) {
        chestsArray[i] = {
            id: i,
            items: createChestItems(),
            coords: randomCoord(true),
            opened: false
        };
        // console.log(chestsArray[i]);
        //place chest (□) in map
        placeAt(chestsArray[i].coords[0],chestsArray[i].coords[1], "□");
    }
}

// returns list of chest item objects
function createChestItems() {
    let itemsArray = [];
    // 1-5 items
    let numOfItems =(Math.floor(Math.random() * Math.round(5+ 0.1*floorLevel)) + 1); // 0-5(+ 1 every 5 levels) items
    if (numOfItems > 12) {  // max 12 items
        numOfItems = 12;
    }
    // console.log("NumofItems: "+ numOfItems);

    for (let i = 0; i < numOfItems; i++) {
        // 1-120 = coin (60%)
        // 121-185 = exp (32.5%)
        // 186-195 = hp potion (5%)
        // 196,197 = spd potion(1%)
        // 198,199 = luck potion (1%)
        // 200 = escape crystal (0.5%)
        let itemType = Math.floor(Math.random() * 200) + 1; 
        if (itemType >= 1 && itemType <= 120) {
            let amount = (Math.floor(Math.random() * 12) + 1) + floorLevel; // 1-12 coins + 1*floor level
            itemsArray[i] = {item: "coin", amount: amount, itemNum: i};
        }
        else if (itemType >= 121 && itemType <= 185) {
            let amount = (Math.floor(Math.random() * 8) + 1) + floorLevel; // 1-8 exp + 1*floor level
            itemsArray[i] = {item: "exp", amount: amount, itemNum: i};
        }
        else if (itemType >= 186 && itemType <= 195) {
            let amount = 1; // 1 hp potion
            itemsArray[i] = {item: "hp", amount: amount, itemNum: i};
        }
        else if (itemType >= 196 && itemType <= 197) {
            let amount = 1; // 1 spd potion
            itemsArray[i] = {item: "spd", amount: amount, itemNum: i};
        }
        else if (itemType >= 198 && itemType <= 199) {
            let amount = 1; // 1 luck potion
            itemsArray[i] = {item: "luck", amount: amount, itemNum: i};
        }
        else {
            let amount = 1; // 1 escape crystal
            itemsArray[i] = {item: "esc", amount: amount, itemNum: i};
        }
        // console.log(itemsArray[i]);
    }
    return itemsArray;
}

function spawnPortal() {
    let coords = randomCoord(false);
    placeAt(coords[0],coords[1], "◊");
}

// picks random coordinates to spawn entities and returns [x,y]
function randomCoord(isChest) {
    let clear = false;
    let x = 0;
    let y = 0;
    while (!clear) {
        let randX = Math.floor(Math.random() * ((dungeonMapLength-1-2) - 1 + 1)) + 1; // dungeonMapLength -1 (to offset since array starts at 0) -2 (1 space thinkness walls on both sides of map)
        let randY = Math.floor(Math.random() * ((dungeonMapWidth-1-3) - 1 + 1)) + 1;  // dungeonMapLength -1 (to offset since array starts at 0) -3 (1 space thinkness walls on top and 2 space thickness wall on bottom of map)
        if (dungeonMap[randY][randX] === " ") {
            // make sure not blocking a door
            if (dungeonMap[randY-1][randX] !== "█" && dungeonMap[randY+1][randX] !== "█" && dungeonMap[randY][randX-1] !== "█" && dungeonMap[randY][randX+1] !== "█"
                // dungeonMap[randY-1][randX] !== "╠" && dungeonMap[randY+1][randX] !== "╠" && dungeonMap[randY][randX-1] !== "╠" && dungeonMap[randY][randX+1] !== "╠" &&
                // dungeonMap[randY-1][randX] !== "═" && dungeonMap[randY+1][randX] !== "═" && dungeonMap[randY][randX-1] !== "═" && dungeonMap[randY][randX+1] !== "═" &&
                // dungeonMap[randY-1][randX] !== "╩" && dungeonMap[randY+1][randX] !== "╩" && dungeonMap[randY][randX-1] !== "╩" && dungeonMap[randY][randX+1] !== "╩"
            ) {
                // if this is coords for a chest, make chests spawn beside a wall
                if (isChest) {
                    if (dungeonMap[randY-1][randX] === "▓" || dungeonMap[randY+1][randX] === "▓" || dungeonMap[randY][randX-1] === "▓" || dungeonMap[randY][randX+1] === "▓") { 
                        // console.log(dungeonMap[randY-1][randX] === "▓" || dungeonMap[randY+1][randX] === "▓" || dungeonMap[randY][randX-1] === "▓" || dungeonMap[randY][randX+1] === "▓"); 
                        x = randX;
                        y = randY;
                        clear = true;  
                    }    
                }
                else {
                    x = randX;
                    y = randY;
                    clear = true;
                }
            }
        }
    }
    // console.log("x: "+x+", y: "+y);
    return [x,y];
}

// rewrites the dungeon map text display on every WASD/arrowkey input
function renderMap() {
    // console.log("playerx: "+playerX+", playery: "+playerY+", playerxold: "+playerXOld+", playeryold: "+playerYOld);
    const existingMap = document.getElementById("dungeonMap");
    if (!existingMap) {
        console.error('dungeonMap element not found for renderMap');
        return;
    }
    if (!dungeonMap || dungeonMap.length === 0) {
        console.warn('dungeonMap is empty, cannot render');
        return;
    }
    existingMap.remove();
    const newMap = document.createElement('div');
    newMap.setAttribute("id", "dungeonMap");
    newMap.classList.add("map");
    // newMap.style.marginBlockStart = -window.innerHeight+852+"px";
    newMap.style.marginBlockStart = -window.innerHeight+gameContainer.offsetHeight+345-(179.35*(numOfRows-1))+"px";

    newMap.appendChild(outOfBoundsFillerY(-1));

    if (playerY <= dungeonMapHalfWidth) {  // looks at the dungeon map starting from y = 0 (cut off bottom half)
        for (let i = 0; i < dungeonMap.length-dungeonMapHalfWidth+playerY; i++) {
            newMap.appendChild(updateMap(i));
        }
    }
    else {  // looks at the dungeon map starting from an offset Y value (cut off top half)
        for (let i = playerY-dungeonMapHalfWidth; i < dungeonMap.length; i++) {
            newMap.appendChild(updateMap(i));
        }
    }

    newMap.appendChild(outOfBoundsFillerY(1));
    mapContainer.appendChild(newMap);
}
function updateMap(i) { // called by renderMap()
    const pre = document.createElement('pre');
    pre.innerText += outOfBoundsFillerX(-1);
    
    if (playerX <= dungeonMapHalfLength) {  // looks at the dungeon map starting from x = 0 (cut off right half)
        for (let j = 0; j < dungeonMap[i].length-dungeonMapHalfLength+playerX; j++) { 
            updatePlayerMapPos(i,j);
            pre.innerText += dungeonMap[i][j];
        }
    }
    else {  // looks at the dungeon map starting from an offset X value (cut off left half)
        for (let j = playerX-dungeonMapHalfLength; j < dungeonMap[i].length; j++) {  
            updatePlayerMapPos(i,j);
            pre.innerText += dungeonMap[i][j];
        }
    }
    
    pre.innerText += outOfBoundsFillerX(1);
    return pre;
}
function updatePlayerMapPos(i,j) { // called by updateMap()
    if (i == playerY && j == playerX) { //places player character at new coords
        dungeonMap[i] = dungeonMap[i].replaceAt(j, playerCh);
    }
    else if (i == playerYOld && j == playerXOld) { //removes player character from previous coords
        //alert(playerYOld+" "+playerXOld)
        dungeonMap[playerYOld] = dungeonMap[playerYOld].replaceAt(playerXOld, " ");
    }
}

// helper function to place entities in map
function placeAt(x,y,char) {
    dungeonMap[y] = dungeonMap[y].replaceAt(x, char);
}
String.prototype.replaceAt = function(index, replacement) {
    return this.substring(0, index) + replacement + this.substring(index + replacement.length);
}

function updatePlayerCoord() {
    playerYOld = playerY;
    playerXOld = playerX;
}

function outOfBoundsFillerY(a) {    // takes in argument "a" which will either be -1 (meaning top half) or 1 (meaning bottom half)
    const dFrag = document.createDocumentFragment();
    for (let i = 0; i < (playerY-dungeonMapHalfWidth)*a; i++) {
        const pre = document.createElement('pre');
        for (let j = 0; j < dungeonMap[i].length; j++) {
            pre.innerText += "░";
        }   
        dFrag.appendChild(pre);
    }
    return dFrag;
}
function outOfBoundsFillerX(a) {    // takes in argument "a" which will either be -1 (meaning front half) or 1 (meaning back half)
    let filler = "";
    for (let i = 0; i < (playerX-dungeonMapHalfLength)*a; i++) {
        filler += "░";
    }
    return filler;
}

function getRadiusParams(length, width) {   // returns set of parameters that determine size and shape of radius to check for things in
    let boxStartX = 0;
    let boxStartY = 0;
    //check right side
    let right = 0;
    for (let i = playerX+1; i < playerX+1+length; i++) {
        if (i >= 0) {
            // console.log("rightside: "+i) 
            right++;
            if (dungeonMap[playerY][i] !== " ") {
                if(dungeonMap[playerY][i] === "●" || dungeonMap[playerY][i] === "□" || dungeonMap[playerY][i] === "◊") { // ignore entities (monsters, chests and portals)
                    continue;
                }
                break;
            }  
        }
    }
    //check left side
    let left = 0;
    for (let i = playerX-1; i > playerX-1-length; i--) {
        if (i < dungeonMapLength) {
            boxStartX = i;  
            // console.log("leftside: "+i) 
            left++;       
            if (dungeonMap[playerY][i] !== " ") {
                if(dungeonMap[playerY][i] === "●" || dungeonMap[playerY][i] === "□" || dungeonMap[playerY][i] === "◊") { // ignore entities (monsters, chests and portals)
                    continue;
                }
                break;
            }
        } 
    }
    let L = left+1+right;
    //console.log("StartX: "+boxStartX+", L = "+L);

    //check top side
    let top = 0;
    for (let i = playerY-1; i > playerY-1-width; i--) {
        if (i >= 0) {
            boxStartY = i; 
            // console.log("topside: "+i)  
            top++;     
            if (dungeonMap[i][playerX] !== " ") {
                if(dungeonMap[i][playerX] === "●" || dungeonMap[i][playerX] === "□" || dungeonMap[i][playerX] === "◊") { // ignore entities (monsters, chests and portals)
                    continue;
                }
                break;
            }
        }
    }
    //check bottom side
    let bottom = 0;
    for (let i = playerY+1; i < playerY+1+width; i++) { 
        if (i < dungeonMapWidth) {
            // console.log("bottomside: "+i)  
            bottom++;      
            if (dungeonMap[i][playerX] !== " ") {
                if(dungeonMap[i][playerX] === "●" || dungeonMap[i][playerX] === "□" || dungeonMap[i][playerX] === "◊") { // ignore entities (monsters, chests and portals)
                    continue;
                }
                break;
            } 
        } 
    }
    let W = top+1+bottom;
    //console.log("StartY: "+boxStartY+", W = "+W);

    return [boxStartX,boxStartY,L,W]; 
}
// to keep track if player is close enough to an entity to interact with it
let chestDetectedBool = false;
let portalDetectedBool = false;
let doorDetectedBool = false;
let monsterDetectedBool = false;

function checkForMonsters() {
    if (bossFight) {
        if (playerX >= roomLength+45) {
            monsterDetected(true);
        }
    }
    else {
        const radiusParams = getRadiusParams(6,3); // [x,y,L,W]
        let x = radiusParams[0];
        let y = radiusParams[1];
        let L = radiusParams[2];
        let W = radiusParams[3];

        // monsterDetected = false;
        let monsterDetectedCount = 0;

        let monstersCoords = []; // store the coords of all monsters within radius to later compare and find closest monster

        let radiusView = "";
        //console.log("checking for monsters...");
        for (let i = y; i < W+y; i++) {
            for (let j = x; j < L+x; j++) {
                
                if(dungeonMap[i][j] === "●") {      // check for monsters within radius
                    //console.log("monster detected");
                    monsterDetectedCount++;
                    monstersCoords.push({x:j, y:i});
                }

                radiusView += dungeonMap[i][j];
            }
            radiusView += "\n";
        }
        // determine if any monsters detected
        if (monsterDetectedCount > 0) {
            closestMonsterCoords[0] = getClosest(monstersCoords)[0];
            closestMonsterCoords[1] = getClosest(monstersCoords)[1];
            monsterDetected(true);
        }
        else {
            closestMonsterCoords[0] = -1;
            closestMonsterCoords[1] = -1;
            monsterDetected(false);
        }
        // console.log(radiusView);    
    }
    
}

function checkForChestsPortalsDoors() {
    const radiusParams = getRadiusParams(2,1); // [x,y,L,W]
    let x = radiusParams[0];
    let y = radiusParams[1];
    let L = radiusParams[2];
    let W = radiusParams[3];

    // chestDetectedBool = false;
    // portalDetected = false;
    let chestDetectedCount = 0;
    let portalDetectedCount = 0;
    let doorDetectedCount = 0;

    let chestsCoords = [];  // store the coords of all chests within radius to later compare and find closest chest

    let radiusView = "";
    //console.log("checking for chests and portals...");
    for (let i = y; i < W+y; i++) {
        for (let j = x; j < L+x; j++) {
            
            if (dungeonMap[i][j] === "□") {     // check for chests within radius
                //console.log("chest detected");
                chestDetectedCount++;
                chestsCoords.push({x:j, y:i});
            }
            if (dungeonMap[i][j] === "◊") {     // check for portals within radius
                //console.log("portal detected");
                portalDetectedCount++;
            }
            if (dungeonMap[i][j] === "█"
                // dungeonMap[i][j] === "╩" || dungeonMap[i][j] === "═" || dungeonMap[i][j] === "╠"
            ) {     // check for doors within radius
                
                doorDetectedCount++;
            }

            radiusView += dungeonMap[i][j];
        }
        radiusView += "\n";
    }

    // determine if any chests detected
    if (chestDetectedCount > 0) {
        closestChestCoords[0] = getClosest(chestsCoords)[0];
        closestChestCoords[1] = getClosest(chestsCoords)[1];
        chestDetected(true);
    }
    else {
        closestChestCoords[0] = -1;
        closestChestCoords[1] = -1;
        chestDetected(false);
    }
    // determine if any portals detected
    if (portalDetectedCount > 0) {
        portalDetected(true);
    }
    else {
        portalDetected(false);
    }
    // determine if any doors detected
    if (doorDetectedCount > 0) {
        doorDetected(true);
    }
    else {
        doorDetected(false);
    }
    // console.log(radiusView);
}

function getClosest(array) {    // returns coords of item in array that is closest to player coords, [x,y]
    // alert("x: "+array[0].x+", y: "+array[0].y)
    let closestItemIndex = 0;
    let closestDistance = 999;
    for (let i = 0; i < array.length; i++) {
        //calculate distance from player
        let d = Math.sqrt((array[i].x - playerX)**2+(array[i].y - playerY)**2);
        // console.log(d)
        // console.log(array[i].x, playerX, array[i].y, playerY)
        if (d < closestDistance) {
            closestDistance = d;
            closestItemIndex = i;
        }
    }
    return [array[closestItemIndex].x,array[closestItemIndex].y]
}

function monsterDetected(detected) {
    if (detected) { // note: after detecting, check if the monster detected is already engaged in a fight, if yes, then show button, if no then auto start fight
        if (!monsterDetectedBool) { // if monsterDetectedBool, then monster has already been detected, so dont show new message
            monsterDetectedBool = true;

            // get monster object that is closest to player
            let closestMonster;
            if (bossFight) {
                closestMonster = bossMonster;
                console.log("AAAA")
            }
            else {
                closestMonster = monsterArray.find(x => x.coords[0] == closestMonsterCoords[0] && x.coords[1] == closestMonsterCoords[1]); 
            }
            //check if monster is engaged in battle already
            if (closestMonster.engaged) {
                narratorMessage("You see your teammate fighting a monster");
                document.getElementById("fightMonsterButton").style.display = "block"; // show join fight button
            }
            else {
                initCombat();
            }
        }
    }
    else {
        monsterDetectedBool = false;
        document.getElementById("fightMonsterButton").style.display = "none";  // hide join fight button
    } 
}
function chestDetected(detected) {
    if (detected) {
        if (!chestDetectedBool) {
            chestDetectedBool = true;

            // get chest object that is closest to player
            let closestChest = chestsArray.find(x => x.coords[0] == closestChestCoords[0] && x.coords[1] == closestChestCoords[1]);
            if (!closestChest.opened) { // only send message if new chest
                narratorMessage("You find a chest");    
            } 
            
        }
        document.getElementById("chestButton").style.display = "block"; // show open chest button
    }
    else {
        chestDetectedBool = false;
        document.getElementById("chestButton").style.display = "none";  // hide open chest button
    } 
}
function portalDetected(detected) {
    if (detected) {
        if (!portalDetectedBool) {
            portalDetectedBool = true;
            narratorMessage("You approach a portal");
        }
        document.getElementById("portalButton").style.display = "block"; // show enter portal button
    }
    else {
        portalDetectedBool = false;
        document.getElementById("portalButton").style.display = "none";  // hide enter portal button
    } 
}
function doorDetected(detected) {
    if (detected) {
        if (!doorDetectedBool) {
            doorDetectedBool = true;
            narratorMessage("You approach a door");
        }
        document.getElementById("doorButton").style.display = "block"; // show enter portal button
    }
    else {
        doorDetectedBool = false;
        document.getElementById("doorButton").style.display = "none";  // hide enter portal button
    } 
}

function initCombat() {
//    {
//      id: int,
//      monsters:[ {hp, hpMax, atk, isHealer, type}, {hp,...}, ...],
//      coords: [x,y],
//      engaged: bool
//    },
    if (monsterDetectedBool) {
        // get the closest monster obj
        let closestMonster;
        if (bossFight) {
            closestMonster = bossMonster;
            console.log("BBBB")
        }
        else {
            closestMonster = monsterArray.find(x => x.coords[0] == closestMonsterCoords[0] && x.coords[1] == closestMonsterCoords[1]);
        }
        
        // show combat screen
        combatScreen(closestMonster);
        
        // send narrator message
        if (closestMonster.engaged) {
            narratorMessage("You join the fight!");
        }
        else {
            // set engaged state of monster to true
            closestMonster.engaged = true; 
            // narrator message different depending on group size
            switch (closestMonster.monsters.length) {
                case 1:
                    narratorMessage("The monster notices you and attacks!");
                    break;
                case 2:
                    narratorMessage("A dyad of monsters attack you!");
                    break;
                case 3:
                    narratorMessage("A group of monsters surround you!");
                    break;
            }
        }

        // monster attack (ie. attackPlayer)
        for (let i = 0; i < closestMonster.monsters.length; i++) {
            let mons = closestMonster.monsters[i];
            let attackTimer = setInterval(() => {
                let allPlayersDefeated = false;
                for (let j = 0; j < numberOfPlayers; j++) { // check if any players still alive
                    if (players[j].hp > 0) {
                        allPlayersDefeated = false;
                        break;
                    }
                    allPlayersDefeated = true;
                }
                if (allPlayersDefeated) {   // if all players dead, stop attacking
                    console.log("player dead1, i:"+i);
                    clearInterval(attackTimer);
                    gameOver();
                }
                else if (mons.hp <= 0) { // or if monster dead, stop attacking
                    mons.hp = 0;
                    clearInterval(attackTimer);
                }
                else {
                    let move = (Math.floor(Math.random() * 3) + 1) > 1 ? true : false; // 66% chance to attack (or heal if healer)
                    if (move) {
                        if (bossFight) {
                            if (mons.hp < mons.hpMax*0.3) {
                                let heal = (Math.floor(Math.random() * 2) + 1) > 1 ? true : false;
                                if (heal) { // boss monster has 50% chance to heal when under 30% hp
                                    mons.isHealer = true;
                                }
                                else {
                                    mons.isHealer = false;
                                }
                            }
                            else {
                                mons.isHealer = false;
                            }
                        }
                        if (mons.isHealer) { // if it is healer, then heal all monsters
                            for (let j = 0; j < closestMonster.monsters.length; j++) {
                                let targetMons = closestMonster.monsters[j];
                                if (targetMons.hp > 0 && targetMons.hp < targetMons.hpMax) {    // if monster is not dead and not full health, then it can be healed
                                    targetMons.hp += mons.atk;
                                    if (bossFight) {
                                        console.log("monsterId"+closestMonster.id+"Num"+j, mons.atk, bossMonsterModels[targetMons.type].length)
                                        healingAnimation("monsterId"+closestMonster.id+"Num"+j, mons.atk, bossMonsterModels[targetMons.type].length);
                                    }
                                    else {
                                        healingAnimation("monsterId"+closestMonster.id+"Num"+j, mons.atk, monsterModels[targetMons.type].length);
                                    }
                                    
                                    if (targetMons.hp > targetMons.hpMax) {     // to prevent hp go over maximum
                                        targetMons.hp = targetMons.hpMax;
                                    }
                                    // update monster hp display
                                    document.getElementById("monsterId"+closestMonster.id+"Num"+j+"HP").innerText = targetMons.hp;    
                                } 
                            }
                        }
                        else {  // else attack one of the players
                            monsterAtkAnimation("monsterId"+closestMonster.id+"Num"+i); // attack animation
                            let playerNum = Math.floor(Math.random() * numberOfPlayers); // randomly choses one of the players
                            let missed = (Math.floor(Math.random() * 100) + 1) <= 20 ? true : false; // 20% chance to miss
                            if (missed) {
                                missedHitAnimation("player"+playerNum, playerCombatModel[players[playerNum].characterModel].length); // missed animation
                            }
                            else {
                                let dmg = 0;
                                let crit = (Math.floor(Math.random() * 20) + 1) == 1 ? true : false; // 5% chance critical
                                // decrease player hp
                                if (crit) {
                                    dmg = Math.round(mons.atk*1.3*((100-players[playerNum].armor)/100));
                                    players[playerNum].hp -= dmg;
                                    critHitAnimation("player"+playerNum, playerCombatModel[players[playerNum].characterModel].length); // player crit damage animation
                                } 
                                else {
                                    dmg = Math.round(mons.atk*((100-players[playerNum].armor)/100));
                                    players[playerNum].hp -= dmg;
                                }
                                
                                // if player dead, gameover screen
                                if (players[playerNum].hp <= 0) {
                                    console.log("player dead2, i:"+i)
                                    players[playerNum].hp = 0;  // to prevent player hp to go under 0
                                    gameOver();
                                }
                                updateHPBar(players[playerNum].num);
                                takeDamageAnimation("player"+playerNum, dmg, playerCombatModel[players[playerNum].characterModel].length);  // player take damage animation 
                            }
                        }  
                    }
                }
                
            },1500 + 500*i); // 1st monster does a move every 1.5 sec, 2nd monster every 2 sec, 3rd monster every 2.5 sec 
        } 
    }
}
function attackMonster(btnId) {
    let atkBtn = document.getElementById(btnId);
    if (!atkBtn.classList.contains("disabled")) {   // if cooldown over
        let temp = btnId.split("atkBtnId");
        let temp2 = temp[1].split("Num");
        let monsterId = temp2[0];
        let monsterNum = temp2[1];
    
        playerAtkAnimation("player"+players[0].num);     // attack animation
        let mons;
        if (bossFight) {
            mons = bossMonster;
        }
        else {
            mons = monsterArray.find(x => x.id == monsterId); // get the target monster
        } 
        let targetMons = mons.monsters[monsterNum];
        let missed = (Math.floor(Math.random() * 100) + 1) > players[0].accu ? true : false; // % chance to miss (depends on player weapon accu)
        if (missed) {
            if (bossFight) {
                missedHitAnimation("monsterId"+monsterId+"Num"+monsterNum, bossMonsterModels[targetMons.type].length);
            }
            else {
                missedHitAnimation("monsterId"+monsterId+"Num"+monsterNum, monsterModels[targetMons.type].length); // missed animation    
            }
            
            narratorMessage((Math.floor(Math.random() * 2) + 1) == 1 ? "You miss your attack" : "The monster dodges your attack"); // two different variations of missed attack message
        }
        else {
            let dmg = 0;
            let crit = (Math.floor(Math.random() * 100) + 1) <= players[0].crit ? true : false; // % chance to deal crit damage (depends on player weapon crit)
            if (crit) { // decrease target monster hp by player atk dmg (depends on player weapon)
                dmg = Math.round(players[0].atk*1.3);
                targetMons.hp -= dmg;
                narratorMessage("You deliver a critical hit!");
                if (bossFight) {
                    critHitAnimation("monsterId"+monsterId+"Num"+monsterNum, bossMonsterModels[targetMons.type].length); // crit animation
                }
                else {
                    critHitAnimation("monsterId"+monsterId+"Num"+monsterNum, monsterModels[targetMons.type].length); // crit animation    
                }
                
            }
            else {
                dmg = players[0].atk
                targetMons.hp -= dmg;
            }
            if (targetMons.hp < 0) {    // to make sure monster's hp doesnt go below 0
                targetMons.hp = 0;
            }
            // update monster hp display
            document.getElementById("monsterId"+monsterId+"Num"+monsterNum+"HP").innerText = targetMons.hp;
            if (bossFight) {
                takeDamageAnimation("monsterId"+monsterId+"Num"+monsterNum, dmg, bossMonsterModels[targetMons.type].length);    // monster take damage animation
            }
            else {
                takeDamageAnimation("monsterId"+monsterId+"Num"+monsterNum, dmg, monsterModels[targetMons.type].length);    // monster take damage animation
            }

            // send message and update counter if target monster defeated       
            if (targetMons.hp <= 0) {
                updateMonstersDefeatedCount(1);
                narratorMessage("You killed a monster");
            }
            
            // check if any monsters still alive
            let allMonstersDefeated = false;
            for (let i = 0; i < mons.monsters.length; i++) { 
                if (mons.monsters[i].hp > 0) {
                    allMonstersDefeated = false;
                    break;
                }
                allMonstersDefeated = true;
            }
            if (allMonstersDefeated) { // if all monsters defeated, then
                setTimeout(() => {
                    combatReward(mons.monsters);
                    endCombat();
                }, 500);   
            }    
        }

        // attack cooldown
        for (let i = 0; i < mons.monsters.length; i++) {
            let btn = document.getElementById(btnId.split("Num")[0]+"Num"+i);
            btn.classList.add("disabled");
            if (mons.monsters[i].hp > 0) {
                let width = 100;
                let cdBar = setInterval(() => {
                    width--;
                    if (width < 0) {
                        width = 0;
                    }
                    btn.children[0].style.width = width+"%";
                }, players[0].cd*10);
                setTimeout(() => {
                    // if monster still alive, button re enable button
                    btn.classList.remove("disabled");
                    btn.children[0].style.width = "0%";
                    clearInterval(cdBar);
                }, players[0].cd*1000);     // cooldown depends on player weapon
            }            
        } 
    }  
}

function combatScreen(closestMonster) {
    document.getElementById("combatScreen").style.display = "block";
    // document.getElementById("overlay").style.display = "block";
    freeze = true;  // prevent player from moving
    // stops all player movements
    playerMovements.up = false;
    playerMovements.down = false;
    playerMovements.left = false;
    playerMovements.right = false;

    addPlayerToCombatScreen(players[0].num);
    if (!players[0].backpack[1].inCooldown) {   // if not in cooldown, then
        itemsBtnToggle("item1Btn", true);  // enable Speed potion button
    }
    if (!players[0].backpack[2].inCooldown) {   // if not in cooldown, then
        itemsBtnToggle("item2Btn", true);  // enable Luck potion button
    }

//    {
//      id: int,
//      monsters:[ {hp, hpMax, atk, isHealer, type}, {hp,...}, ...],
//      coords: [x,y],
//      engaged: bool
//    },
    for (let i = 0; i < closestMonster.monsters.length; i++) {
        let id = closestMonster.id;
        let num = i;
        let type = closestMonster.monsters[i].type;
        let hp = closestMonster.monsters[i].hp;
        let hpMax = closestMonster.monsters[i].hpMax;

        addMonsterToCombatScreen(id, num, type, hp, hpMax);
    }
    
}

function addPlayerToCombatScreen(id) {
// <div id="playersContainer" style="width: 200px;">
//     <div class="player">
//         <div id="player1" class="characterContainer">
//             <pre>  _/\_/\_  </pre>
//             <pre> /  - ~ -\ </pre>
//             <pre>(|       |)</pre>
//             <pre> \_ __x _/ </pre>
//             <pre>   U   U   </pre>
//             <p class="characterHP"><span class="player1HP">70</span>/100 HP</p> 
//         </div>
//     </div>
// </div>

    // build player
    let player = document.createElement("div");
    player.classList.add("player");
    let characterContainer = document.createElement("div");
    characterContainer.setAttribute("id", "player"+id);
    characterContainer.classList.add("characterContainer");
    playerCombatModel[players[0].characterModel].forEach(element => {
        let pre = document.createElement("pre");
        pre.innerText = element;
        characterContainer.appendChild(pre);
    });
    let characterHP = document.createElement("p");
    characterHP.classList.add("characterHP");
    let span = document.createElement("span");
    span.classList.add("player"+id+"HP");
    span.innerText = players[0].hp;
    characterHP.appendChild(span);
    span.insertAdjacentText("afterend", "/"+players[0].hpMax+" HP");

    characterContainer.appendChild(characterHP);
    player.appendChild(characterContainer);

    // append player to container
    document.getElementById("playersContainer").appendChild(player);
}

function addMonsterToCombatScreen(id, num, type, hp, hpMax) {
// <div id="monstersContainer">
//     <div class="monster">
//         <div id="monster1" class="characterContainer" style="position: relative; right: 0%;">
//             <pre>           </pre>
//             <pre>           </pre>
//             <pre> \ /       </pre>
//             <pre>(* * )oooo></pre>
//             <pre>  ^  ^  ^  </pre>
//             <p class="characterHP"><span id="monster1HP">20</span>/50 HP</p>
//         </div>
//         <div id="atkBtn1" class="atkBtn button noselect disabled">
//             <div id="atkBtn1Cooldown" class="buttonCooldown" style="width: 50%;"></div>
//             <p>Attack</p>
//         </div>
//     </div>
// </div>

    // build monster
    let monster = document.createElement("div");
    monster.classList.add("monster");
    let characterContainer = document.createElement("div");
    characterContainer.setAttribute("id", "monsterId"+id+"Num"+num);
    characterContainer.classList.add("characterContainer");
    characterContainer.style.right = "0%";
    if (bossFight) {
        bossMonsterModels[type].forEach(element => {
            let pre = document.createElement("pre");
            pre.innerText = element;
            characterContainer.appendChild(pre);
        });
    }
    else {
        monsterModels[type].forEach(element => {
            let pre = document.createElement("pre");
            pre.innerText = element;
            characterContainer.appendChild(pre);
        });    
    }
    
    let characterHP = document.createElement("p");
    characterHP.classList.add("characterHP");
    let span = document.createElement("span");
    span.setAttribute("id", "monsterId"+id+"Num"+num+"HP");
    span.innerText = hp;
    characterHP.appendChild(span);
    span.insertAdjacentText("afterend", "/"+hpMax+" HP");

    characterContainer.appendChild(characterHP);
    monster.appendChild(characterContainer);

    // build attack button
    let atkBtn = document.createElement("div");
    atkBtn.setAttribute("id", "atkBtnId"+id+"Num"+num);
    if (bossFight) {
        atkBtn.style.marginInlineStart = "10px";
    }
    atkBtn.classList.add("atkBtn", "button", "noselect");
    let buttonCooldown = document.createElement("div");
    buttonCooldown.setAttribute("id", "atkBtnId"+id+"Num"+num+"Cooldown");
    buttonCooldown.classList.add("buttonCooldown");
    let p = document.createElement("p");
    p.innerText = "Attack";

    atkBtn.appendChild(buttonCooldown);
    atkBtn.appendChild(p);
    atkBtn.addEventListener("click", () => {
        if (!gameover) {
            attackMonster("atkBtnId"+id+"Num"+num); 
        }
    });

    monster.appendChild(atkBtn);

    // append monster container
    document.getElementById("monstersContainer").appendChild(monster);
}

function buildInventoryBarAndBackpack() {
    // removes any existing support items before building/rebuilding inv bar and backpack
    let supportItems = document.getElementsByClassName("support-item");
    while(supportItems[0]) {
        supportItems[0].parentNode.removeChild(supportItems[0]);
    }
    
    // construct inventory bar for combat screen and backpack
    let hasItems = false;
    players[0].backpack.forEach(item => {
        if (item.remaining > 0) {
            hasItems = true;
        }
    });
    if (!hasItems) {
        let div = document.createElement("div");
        div.classList.add("support-item");
        let p = document.createElement("p");
        p.style.height = "50px;"
        p.innerText = "----- NO ITEMS -----";
        div.appendChild(p);
        let clone = div.cloneNode(true);

        // inventory bar
        document.getElementById("inventoryBar").appendChild(div);

        // backpack
        document.getElementById("backpackContainer").appendChild(clone);
    }
    for (let i = 0; i < players[0].backpack.length; i++) {
        if (players[0].backpack[i].remaining > 0) {
            let itemName = players[0].backpack[i].item;  // get the item name
            let itemId = players[0].backpack[i].itemId;  // get item id

            // construct support-item div
            let div = document.createElement("div");
            div.classList.add("support-item");
            //construct item label and item remaining counter
            let labelDiv = document.createElement("div");
            let p = document.createElement("p");
            p.innerText = itemName;
            let p2 = document.createElement("p");
            let span = document.createElement("span");
            span.classList.add("supportItemRemain"+itemId);
            span.innerText = players[0].backpack[i].remaining;
            p2.appendChild(span);
            span.insertAdjacentText("afterend", "/"+players[0].backpack[i].total);
            labelDiv.appendChild(p);
            labelDiv.appendChild(p2);

            div.appendChild(labelDiv);

            let clone = div.cloneNode(true);    // create clone of the support-item div to be used in backpack

            // construct use button
            let useBtnDiv = document.createElement("div");
            useBtnDiv.classList.add("item"+itemId+"Btn", "button", "noselect");
            let buttonCooldown = document.createElement("div");
            buttonCooldown.classList.add("buttonCooldown", "item"+itemId+"BtnCooldown");
            let iconDiv = document.createElement("div");
            iconDiv.classList.add("itemIcon")
            supportItemModels[itemId].forEach(element => {
                let pre = document.createElement("pre");
                pre.innerText = element;
                iconDiv.appendChild(pre);
            });

            useBtnDiv.appendChild(buttonCooldown);
            useBtnDiv.appendChild(iconDiv);
            useBtnDiv.addEventListener("click", () => {
                if (!gameover) {
                useItem(itemId); 
                }
            });

            let useBtnDivClone = useBtnDiv.cloneNode(true);
            useBtnDivClone.addEventListener("click", () => {
                if (!gameover) {
                useItem(itemId); 
                }
            });

            div.appendChild(useBtnDiv);
            clone.appendChild(useBtnDivClone);

            // inventory bar
            document.getElementById("inventoryBar").appendChild(div);
            // backpack
            document.getElementById("backpackContainer").appendChild(clone);

            // disable speed and luck potion buttons
            if (itemId == 1 || itemId == 2) {  // 1 = Speed, 2 = Luck
                itemsBtnToggle("item"+itemId+"Btn", false); 
            }    
        }
        
    }
}
// to enable/disable support items (that are combat only) buttons
function itemsBtnToggle(btnId, isEnabled) {
    if (!isEnabled) {
        Array.from(document.getElementsByClassName(btnId)).forEach(btn => {
            btn.classList.add("disabled");
            btn.disabled = true;
        }); 
    }
    else {
        Array.from(document.getElementsByClassName(btnId)).forEach(btn => {
            btn.classList.remove("disabled");
            btn.disabled = false;
        });
    }
}

function useItem(itemId) {
    let isDisabled = false;
    Array.from(document.getElementsByClassName("item"+itemId+"Btn")).forEach(btn => {
        if (btn.classList.contains("disabled")) {
            isDisabled = true;  // dissable item for cooldown after using it
        }
    });
    if (!isDisabled) {
        // alert(players[0].backpack.find(x => x.itemId == itemId).item);
        let item = players[0].backpack.find(x => x.itemId == itemId);
        if (item.remaining > 0) {   // check if player has any of that item remaining
            if (itemId == 3) {  // 3 = Escape crystal
                // item.remaining--; // decrease remaining amount of the item
                emergencyEscape();  
            }
            else {
                if (itemId == 0) {  // 0 = Health
                    if (players[0].hp >= players[0].hpMax) {    // dont let player heal if full health
                        narratorMessage("Your health is full");
                        return;
                    }
                    heal(players[0].num);
                }
                else if (itemId == 1 && freeze) {  // 1 = Speed. Can only use when in combat (freeze is only true when in combat) 
                    cooldownDecrease(players[0].num);
                }
                else if (itemId == 2 && freeze) {  // 2 = Luck. Can only use when in combat (freeze is only true when in combat)
                    luckBoost(players[0].num);
                }

                // send narrator message
                if(item.remaining-1 > 0) {  // decrease remaining amount of the item
                    narratorMessage("You use a "+item.item+"!");
                }
                else {
                    narratorMessage("You use your last "+item.item);
                }    
            }
            updateSupportItemsCount(itemId, -1);  // update support items display number

            // cooldown for all active buttons
            for (let i = 0; i < players[0].backpack.length; i++) {
                let itemId = players[0].backpack[i].itemId;
                Array.from(document.getElementsByClassName("item"+itemId+"Btn")).forEach(btn => {
                    if (!btn.classList.contains("disabled")) {
                        btn.classList.add("disabled");
                        players[0].backpack[i].inCooldown = true;
                        let width = 100;
                        let cdBar = setInterval(() => {
                            width--;
                            if (width < 0) {
                                width = 0;
                            }
                            btn.children[0].style.width = width+"%";
                        }, 0.55*10);
                        setTimeout(() => {
                            btn.classList.remove("disabled");
                            btn.children[0].style.width = "0%";
                            players[0].backpack[i].inCooldown = false;
                            clearInterval(cdBar);
                        }, 0.55*1000);
                    }
                }); 
            }
        }
        else {
            // send narrator message
            narratorMessage("You do not have any "+item.item+"s remaining");
        }   
        
    }
    
}
function heal(i) {   // 0. health potion: heals player by 50hp
    let healAmount = 50;
    players[i].hp += healAmount; 
    if (players[i].hp > players[i].hpMax) {
        players[i].hp = players[i].hpMax;
    }
    updateHPBar(players[i].num);
    if (freeze) {   // only play healing animation if in battle (freeze is only true when in combat)
        healingAnimation("player"+players[i].num, healAmount, playerCombatModel[players[i].characterModel].length);
    }        
}
function cooldownDecrease(i) { // 1. speed potion: decrease attack cooldown by 40% for 5 sec
    let decreaseAmount = 0.4;
    let duration = 5;
    players[i].cd = players[i].baseCd * (1-decreaseAmount);  // decrease attack cooldown
    if (players[i].cd < 0.395) {  // need to cap it at 0.4 because cooldown breaks when < 0.4 for some reason
        players[i].cd = 0.395;
    }
    // narratorMessage(players[i].cd+"")
    speedPotionAnimation("player"+players[i].num, playerCombatModel[players[i].characterModel].length);  // play animation

    // cooldown
    players[0].backpack[1].inCooldown = true;
    Array.from(document.getElementsByClassName("item1Btn")).forEach(btn => {
        if (!btn.classList.contains("disabled")) {
            btn.classList.add("disabled");
            let width = 100;
            let cdBar = setInterval(() => {
                width--;
                if (width < 0) {
                    width = 0;
                }
                btn.children[0].style.width = width+"%";
            }, duration*10);
            setTimeout(() => {
                players[i].cd = players[i].baseCd;  // reset to original cooldown time
                if (freeze) {   // only re-enable button if still in combat
                    btn.classList.remove("disabled");
                }
                btn.children[0].style.width = "0%";
                clearInterval(cdBar);
                players[0].backpack[1].inCooldown = false;
            }, duration*1000);
        }
    });
}
function luckBoost(i) {   // 2. luck potion: increase crit chance by 300% and accuracy (hit chance) by 8%
    let critIncrAmount = 3;
    let accuIncrAmount = 0.08;
    let duration = 7;
    players[i].crit = players[i].baseCrit * 1+critIncrAmount; // increase crit chance
    players[i].accu = players[i].baseAccu * 1+accuIncrAmount; // increase accu (hit chance)
    luckPotionAnimation("player"+players[i].num, playerCombatModel[players[i].characterModel].length); // play animation

    // cooldown
    players[0].backpack[2].inCooldown = true;
    Array.from(document.getElementsByClassName("item2Btn")).forEach(btn => {
        if (!btn.classList.contains("disabled")) {
            btn.classList.add("disabled");
            let width = 100;
            let cdBar = setInterval(() => {
                width--;
                if (width < 0) {
                    width = 0;
                    alert(width)
                }
                btn.children[0].style.width = width+"%";
            }, duration*10);
            setTimeout(() => {
                players[i].crit = players[i].baseCrit;  // reset to original crit %
                players[i].accu = players[i].baseAccu;  // reset to original accu %
                if (freeze) {   // only re-enable button if still in combat
                    btn.classList.remove("disabled");
                    console.log("remove")
                }
                btn.children[0].style.width = "0%";
                clearInterval(cdBar);
                players[0].backpack[2].inCooldown = false;
            }, duration*1000);
        }
    });
}
function emergencyEscape() {   // 3. escape crystal
    narratorMessage("You teleport out of the dungeon");
    setTimeout(() => {
        exitDungeon();
    },500)
}

function endCombat() {
    document.getElementById("combatScreen").style.display = "none"; // hide combat screen
    document.getElementById("playersContainer").replaceChildren();  // remove all players from combat screen
    document.getElementById("monstersContainer").replaceChildren();  // remove all monsters from combat screen
    itemsBtnToggle("item1Btn", false);  // disable Speed potion button
    itemsBtnToggle("item2Btn", false);  // disable Luck potion button

    freeze = false;
    if (bossFight) {
        generateBossRoom(true);
        bossFight = false;
        fromBossRoom = true;
    }
    else {
        // remove monster from map after defeating it
        console.log("abc",closestMonsterCoords[0],closestMonsterCoords[1])
        placeAt(closestMonsterCoords[0], closestMonsterCoords[1], " "); 
        // remove monster from monsterArray after defeating it
        monsterArray.splice(monsterArray.findIndex(x => x.coords[0] == closestMonsterCoords[0] && x.coords[1] == closestMonsterCoords[1]), 1);    
    }
    
    // reset monsterdetected
    monsterDetectedBool = false;
    
    update();
}
function combatReward(monsters) {   // calculates coin and exp reward after defeating monsters
    let rewardCoins = 0;
    let rewardExp = 0;
    monsters.forEach(m => {
        let coinBaseAmount = Math.floor(Math.random() * (20 - 10 + 1)) + 10; // 10-20 coins
        rewardCoins += coinBaseAmount + 2*(floorLevel); // + 2*floorlevel
        if (bossFight) {
            rewardCoins *= 5;
        }
        let expBaseAmount = Math.floor(Math.random() * (10 - 3 + 1)) + 3; // 3-10 exp
        rewardExp += (m.isHealer) ? Math.round(expBaseAmount + 2*(floorLevel) * 1.3) : expBaseAmount + 2*floorLevel; // + 2*floorlevel (and bonus 30% exp if isHealer)
        if (bossFight) {
            rewardExp *= 5;
        }
    });
    updateCoinCount(rewardCoins); 
    updateExpCount(rewardExp);
    narratorMessage("You gather some coins and exp dropped by the monsters");
    narratorMessage("+"+rewardCoins+" Coins +"+rewardExp+" Exp");
}

function gameOver() {
    gameover = true;
    // alert("You died");
    let deathScreen = document.getElementById("deathScreen");
    if (deathScreen) {
        deathScreen.style.display = "block";
        setTimeout(() => {
            deathScreen.style.opacity = "100%";
            let returnBtn = document.getElementById("returnToHomeBtn");
            if (returnBtn) {
                returnBtn.style.display = "block";
                setTimeout(() => {
                    returnBtn.style.opacity = "100%";
                }, 5100)
            }
        }, 2000);
    }
}

function openChestPopup() {
//    {
//      id: int,
//      items:[ {item, amount, itemNum}, {item,...}, ...],
//      coords: [x,y],
//      opened: bool
//    },
    if (chestDetectedBool) {
        freeze = true;  // prevent player from moving
        // stops all player movements
        playerMovements.up = false;
        playerMovements.down = false;
        playerMovements.left = false;
        playerMovements.right = false;
        

        // get the chest object
        let closestChest = chestsArray.find(x => x.coords[0] == closestChestCoords[0] && x.coords[1] == closestChestCoords[1]);
        if (!closestChest.opened) {
            narratorMessage("You open the chest");
            closestChest.opened = true;
        }
        console.log("chest id: "+closestChest.id)
        
        document.getElementById("chestPopup").style.display = "block"; // show chest popup
        
    // <div class="chestItem" id="item1">
    //     <p>Bundle of Coins
    //         Qty: 100
    //     </p>
    //     <button>take</button>
    // </div>

        // fill chest with items
        let items =  closestChest.items;
        console.log("num of items: "+items.length)
        let chestItemContainers = document.getElementsByClassName("chestItemContainer");
        for (let i = 0; i < items.length; i++) {
            let itemNum = items[i].itemNum;
            let targetItem = items.find(x => x.itemNum == itemNum);

            let chestItem = document.createElement("div");
            chestItem.classList.add("chestItem");
            chestItem.setAttribute("id", "item"+i);
            let p = document.createElement("p");
            let button = document.createElement("button");
            button.innerText = "take";
            if (targetItem.item === "coin") {
                
                p.innerText = (targetItem.amount > 1) ? targetItem.amount+" coins" : "1 coin";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateCoinCount(targetItem.amount);   // increase player coin count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }
            else if (targetItem.item === "exp") {
                
                p.innerText = targetItem.amount+" exp";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateExpCount(targetItem.amount);   // increase player exp count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }
            else if (targetItem.item === "hp") {
                
                p.innerText = "1 Health Potion";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateSupportItemsCount(0, targetItem.amount);   // increase player hp potion count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }
            else if (targetItem.item === "spd") {
                
                p.innerText = "1 Speed Potion";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateSupportItemsCount(1, targetItem.amount);   // increase player speed potion count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }
            else if (targetItem.item === "luck") {
                
                p.innerText = "1 Luck Potion";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateSupportItemsCount(2, targetItem.amount);   // increase player luck potion count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }
            else if (targetItem.item === "esc") {
                
                p.innerText = "1 Escape Crystal";
                button.addEventListener("click", () => {
                    console.log("item"+i+", amount:"+targetItem.amount)
                    updateSupportItemsCount(3, targetItem.amount);   // increase player escape crystal count
                    items.splice(items.findIndex(x => x.itemNum == itemNum), 1); // remove item from item list of this chest
                    document.getElementById("item"+i).remove(); // remove item from chest display
                });
            }


            chestItem.appendChild(p);
            chestItem.appendChild(button);
            chestItemContainers[itemNum].appendChild(chestItem);
        }
    }
}
function closeChestPopup() {
    freeze = false;

    document.getElementById("chestPopup").style.display = "none";
    Array.from(document.getElementsByClassName("chestItem")).forEach(element => {
        element.remove();
    });   
}
function enterPortalPopup() {
    if (portalDetectedBool) {
        freeze = true;  // prevent player from moving
        // stops all player movements
        playerMovements.up = false;
        playerMovements.down = false;
        playerMovements.left = false;
        playerMovements.right = false;
        
        // narratorMessage("You enter the portal");
        document.getElementById("portalPopup").style.display = "block";
    }
}
function closePortalPopup() {
    freeze = false;
    document.getElementById("portalPopup").style.display = "none";
}
function enterDoorPopup() {
    if (doorDetectedBool) {
        console.log("playerX: "+playerX)
        freeze = true;  // prevent player from moving
        // stops all player movements
        playerMovements.up = false;
        playerMovements.down = false;
        playerMovements.left = false;
        playerMovements.right = false;
        
        document.getElementById("doorPopup").style.display = "block";
    }
}
function closeDoorPopup() {
    freeze = false;
    document.getElementById("doorPopup").style.display = "none";
}

function nextFloor() {
    narratorMessage("You descend to the next floor...");
    // // clear all chests and monsters
    // chestsArray.length = 0;
    // monsterArray.length = 0;
    // // clear map
    // dungeonMap.length = 0;
    
    generateFloor(false);
    updateFloorCount();
    closeDoorPopup();
}

function exitDungeon() {
    // Exit handled by Vue component
    if (window.onExitDungeon) {
        window.onExitDungeon();
    } else {
        // Fallback if Vue handler not set
        if (window.location && window.location.pathname) {
            window.location.href = "/lobby";
        }
    }
}

function updateHPBar(id) {
    // updates player hp number in both HP bar and HP in combat screen
    let playerHPNumber = document.getElementsByClassName("player"+id+"HP");
    for(let i = 0; i < playerHPNumber.length; i++){
        playerHPNumber[i].innerText = players[0].hp;
    }
    // updates hp bar color and width
    let hpBar = document.getElementById("player"+id+"HPBar");
    hpBar.style.width = players[0].hp/players[0].hpMax*100+"%";
    if (players[0].hp > 60) {
        hpBar.style.backgroundColor = "#4fc433";
    }
    else if (players[0].hp > 40) {
        hpBar.style.backgroundColor = "#d2c63b";
    }
    else if (players[0].hp > 20) {
        hpBar.style.backgroundColor = "#ed843c";
    }
    else if (players[0].hp > 0) {
        hpBar.style.backgroundColor = "#e93d3d";
    }
}
function updateFloorCount() {
    floorLevel++;
    document.getElementById("floorCount").innerText = floorLevel;
}
function updateCoinCount(amount) {
    playerCoinsEarned += amount;
    earnCoinsAnimation(amount);
}
function updateExpCount(amount) {
    playerExpEarned += amount;
    earnExpAnimation(amount);
}
function updateMonstersDefeatedCount(amount) {
    monstersDefeatedCount += amount;
    document.getElementById("monstersDefeatedCount").innerText = monstersDefeatedCount;
}
function updateSupportItemsCount(itemId, amount) {
    let item = players[0].backpack.find(x => x.itemId == itemId);
    if (item.remaining == 0 && item.total == 0) {   // if player previously did not have this item
        item.remaining += amount;
        buildInventoryBarAndBackpack(); // rebuild backpack
    }
    else {
        item.remaining += amount;    
    }
    
    Array.from(document.getElementsByClassName("supportItemRemain"+itemId)).forEach(element => {
        element.innerText = item.remaining;
    });  
}

function narratorMessage(msg) {
    let narrator = document.getElementById("narratorBox");
    let newMsg = document.createElement("p");
    newMsg.innerText = msg;
    narrator.insertBefore(newMsg, narrator.children[0]);
}

function generateFloor(isFirst) {
    if ((floorLevel+1)%10 == 0) {   // boss floor every 10 floors
        generateBossRoom(false);
        bossFight = true;
    }
    else {
        generateDungeonMap(isFirst);
        console.log("dungeonMapLength: "+dungeonMapLength);
        console.log("dungeonMapWidth: "+dungeonMapWidth);
        console.log("dungeonMapHalfLength: "+dungeonMapHalfLength);
        console.log("dungeonMapHalfWidth: "+dungeonMapHalfWidth);
        spawnMonsters();
        spawnChests();
        updatePortalCounter();
    }
    setTimeout(() => {  // delay to let everything load first
            dungeonMapBorderSize();
    }, 5);
    // dungeonMapBorderSize();
}

function updatePortalCounter() {
    if (portalCounter == 2) {   // guarantee portal spawn every 3 floors
        spawnPortal();
        portalCounter = 0;
    }
    else if (portalCounter == 1) {
        if (Math.floor(Math.random()*2) == 1 || floorLevel == 1) {  // 50% chance portal spawn every 2 floors (or if on floor 2)
            spawnPortal();
            portalCounter = 0;
        }
    }
    else {
        portalCounter++;
    }
}

function update() {
    renderMap();

    checkForMonsters();
    // showfightMonsterButton();

    checkForChestsPortalsDoors();
    // showOpenChestButton();
    // showEnterPortalButton();

    // console.log(closestChestCoords[0], closestChestCoords[1], playerX, playerY);
    // let closestChest = chestsArray.find(x => x.coords[0] == closestChestCoords[0] && x.coords[1] == closestChestCoords[1]);
    // console.log("closest chest id: "+closestChest.id)
}

// updates map and player movement every at ~30 fps
// Store interval ID so it can be cleared
let gameUpdateInterval = null;

function startGameLoop() {
    // Clear any existing interval
    if (gameUpdateInterval) {
        clearInterval(gameUpdateInterval);
    }
    
    gameUpdateInterval = setInterval(() => {
    if (playerMovements.up) {
        if (playerY-1 >= 0) {   //checks new coords are within border
            if (dungeonMap[playerY-1][playerX] === " "){   //checks if it is empty space to determine if can move
                updatePlayerCoord();
                // playerY--;
                playerYBuffer = playerYBuffer-0.5;
                playerY = Math.floor(playerYBuffer);
            }
        }
        playerCh = "▲";    
    }
    else if (playerMovements.left) {
        if (playerX-1 >= 0) {
            if (dungeonMap[playerY][playerX-1] === " "){          
                updatePlayerCoord();
                playerX--;
            }
        }
        playerCh = "◄";    
    }
    else if (playerMovements.down) {
        if (playerY+1 < dungeonMapWidth) { 
            if (dungeonMap[playerY+1][playerX] === " "){
                updatePlayerCoord();
                // playerY++;
                playerYBuffer = playerYBuffer+0.5;
                playerY = Math.ceil(playerYBuffer);
            }
        }
        playerCh = "▼"; 
    }
    else if (playerMovements.right) {
        if (playerX+1 < dungeonMapLength) {
            if (dungeonMap[playerY][playerX+1] === " "){
                updatePlayerCoord();
                playerX++;
            }
        }
        playerCh = "►";
    }
    
    update();  
}, 33);
    
    // Store on window for cleanup
    if (typeof window !== 'undefined') {
        window.gameUpdateInterval = gameUpdateInterval;
    }
}

// Don't start automatically - will be called by initGame

// ======================================== KEYBINDS ======================================== //

document.addEventListener("keydown", function(e) {
    if (!freeze && !gameover) {
        switch(e.keyCode) {
            case 87: //W
            case 38: //arrow up
                e.preventDefault();
                playerMovements.up = true;
                break;
            case 65: //A
            case 37: //arrow left
                e.preventDefault();
                playerMovements.left = true
                break;
            case 83: //S
            case 40: //arrow down
                e.preventDefault();
                playerMovements.down = true
                break;
            case 68: //D
            case 39: //arrow right
                e.preventDefault();
                playerMovements.right = true
                break;
            // case 32: //space
            // case 13: //enter
            // case 69: //E
            // case 70: //F
            //     e.preventDefault();
            //     if (chestDetectedBool) {
            //         openChestPopup();
            //     }
            //     else if (portalDetectedBool) {
            //         enterPortalPopup();
            //     }
            //     else if (monsterDetectedBool) {
            //         initCombat();
            //     }
            //     break;
        }      
    }
});
document.addEventListener("keyup", function(e) {
    if (!freeze && !gameover) {
        switch(e.keyCode) {
            case 87: //W
            case 38: //arrow up
                e.preventDefault();
                playerMovements.up = false;
                break;
            case 65: //A
            case 37: //arrow left
                e.preventDefault();
                playerMovements.left = false;
                break; 
            case 83: //S
            case 40: //arrow down
                e.preventDefault();
                playerMovements.down = false;
                break;
            case 68: //D
            case 39: //arrow right
                e.preventDefault();
                playerMovements.right = false;
                break;
        }
    }
});


// ======================================== ANIMATIONS ======================================== //

function monsterAtkAnimation(id) {
    let character = document.getElementById(id);
    // monster attack animation
    character.style.right = "10%";
    setTimeout(() => {
        character.style.right = "0%";
    }, 100);
}
//player attack movement
function playerAtkAnimation(id) {
    let character = document.getElementById(id);
    // player attack animation
    character.style.left = "10%";
    setTimeout(() => {
        character.style.left = "0%";
    }, 100);
}
function healingAnimation(id, healAmount, modelHeight) {
    let character = document.getElementById(id);
    // show indicator message
    let indicator = document.createElement("p");
    indicator.classList.add("indicatorMsg");
    indicator.innerText = "+"+healAmount+" HP";
    setTimeout(() => {
        indicator.style.opacity = "100%";
        indicator.style.top = "0%";
    }, 50);
    character.appendChild(indicator);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove indicator after 2 sec
    }, 2000);
    
    // green flash 
    setTimeout(() => {
        character.style.color = "#c7f9c5ff";
    }, 10);
    setTimeout(() => {
        character.style.color = "#48d343ff";
    }, 50);
    setTimeout(() => {
        character.classList.add("characterColorTransition");
        character.style.color = "";
        indicator.style.opacity = "0%";
    }, 350);

    setTimeout(() => {
        character.classList.remove("characterColorTransition");
        character.removeAttribute("style");    // remove all styles after animation
    }, 1000);
}
function takeDamageAnimation(id, dmgAmount, modelHeight) {
    let character = document.getElementById(id);
    // show indicator message
    let indicator = document.createElement("p");
    indicator.classList.add("indicatorMsg");
    indicator.style.color = "#9d1d1dff"
    indicator.innerText = dmgAmount;
    setTimeout(() => {
        indicator.style.opacity = "100%";
        indicator.style.top = "-5%";
    }, 50);
    setTimeout(() => {
        indicator.style.top = "7%";
    }, 300)
    setTimeout(() => {
        indicator.style.opacity = "0%";
    }, 300);
    character.appendChild(indicator);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove indicator after 2 sec
    }, 2000);

    // flash grey 
    setTimeout(() => {
        character.style.color = "#f9c5c5ff";
    }, 60);
    setTimeout(() => {
        character.style.color = "grey";
    }, 80);
    setTimeout(() => {
        character.style.color = "";
    }, 160);
    // shake animation 
    setTimeout(() => {
        character.classList.add("shake");
        character.style.left = "1%";
    }, 50);
    setTimeout(() => {
        character.style.right = "1%";
        character.style.left = "0%";
    }, 70);
    setTimeout(() => {
        character.style.right = "0%";
        character.style.left = "1%";
    }, 90);
    setTimeout(() => {
        character.style.left = "0%";
        character.classList.remove("shake");
    }, 110);
    setTimeout(() => {
        character.removeAttribute("style");    // remove all styles after animation
    }, 111);
}
function missedHitAnimation(id, modelHeight) {
    let character = document.getElementById(id);
    // show indicator message
    let indicator = document.createElement("p");
    indicator.classList.add("indicatorMsg");
    indicator.innerText = "missed";
    setTimeout(() => {
        indicator.style.opacity = "50%";
        indicator.style.top = "0%";
    }, 50);
    setTimeout(() => {
        indicator.style.opacity = "0%";
    }, 550);
    character.appendChild(indicator);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove indicator after 2 sec
    }, 2000);
}
function critHitAnimation(id, modelHeight) {
    let character = document.getElementById(id);
    // show indicator message
    let indicator = document.createElement("p");
    indicator.classList.add("indicatorMsg");
    indicator.style.marginBlockStart = "-1.8ch";
    indicator.style.marginInlineStart = "13.5ch";     // to shift it top left
    indicator.style.color = "#c21818a4"
    indicator.innerText = "CRIT";
    setTimeout(() => {
        indicator.style.opacity = "100%";
        indicator.style.top = "-2%";
    }, 0);
    setTimeout(() => {
        indicator.style.opacity = "0%";
    }, 200);
    character.appendChild(indicator);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove indicator after 1 sec
    }, 1000);
}
function speedPotionAnimation(id, modelHeight) {
    let character = document.getElementById(id);
    let magicCircle = document.createElement("div");
    magicCircle.classList.add("magicCircle");
    magicCircle.style.backgroundColor = "#19bccbff";
    setTimeout(() => {
        magicCircle.style.opacity = "50%";
        magicCircle.style.width = "70%";
    }, 50);
    setTimeout(() => {
        magicCircle.style.opacity = "0%";
    }, 350);
    character.appendChild(magicCircle);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove circle after 1 sec
    }, 1000);

    // blue flash 
    character.classList.add("characterColorTransition");
    setTimeout(() => {
        character.style.color = "#c5f5f9ff";
    }, 10);
    setTimeout(() => {
        character.style.color = "#19bccbff";
    }, 50);
    setTimeout(() => {
        character.style.color = "black";
    }, 650);

    setTimeout(() => {
        character.classList.remove("characterColorTransition");
        // character.removeAttribute("style");    // remove all styles after animation
    }, 1000);
}
function luckPotionAnimation(id, modelHeight) {
    let character = document.getElementById(id);
    let magicCircle = document.createElement("div");
    magicCircle.classList.add("magicCircle");
    magicCircle.style.backgroundColor = "#c6ab25ff";
    setTimeout(() => {
        magicCircle.style.opacity = "50%";
        magicCircle.style.width = "70%";
    }, 50);
    setTimeout(() => {
        magicCircle.style.opacity = "0%";
    }, 350);
    character.appendChild(magicCircle);
    setTimeout(() => {
        character.children[modelHeight+1].remove();  // remove circle after 1 sec
    }, 1000);

    // yellow flash 
    character.classList.add("characterColorTransition");
    setTimeout(() => {
        character.style.color = "#f9f5c5ff";
    }, 10);
    setTimeout(() => {
        character.style.color = "#c6ab25ff";
    }, 50);
    setTimeout(() => {
        
        character.style.color = "black";
    }, 350);

    setTimeout(() => {
        character.classList.remove("characterColorTransition");
        // character.removeAttribute("style");    // remove all styles after animation
    }, 1000);
}
function earnCoinsAnimation(amount) {
    let topCoinDisplay = document.getElementById("coinBar");
    let coinCount = document.getElementById("playerCoinCount");
    let coinsEarnedCount = document.getElementById("coinsEarnedCount");
    let addCoinsTop = document.createElement("p");
    addCoinsTop.classList.add("coin-exp-incrementor");
    topCoinDisplay.appendChild(addCoinsTop);
    
    let earnedCoins = playerCoinsEarned-amount;
    let coins = players[0].coin + earnedCoins;
    let counterIncrAnim = setInterval(() => {
        if (amount <= 0) {
            clearInterval(counterIncrAnim);
            addCoinsTop.style.opacity = "0%";
            setTimeout(() => {
                topCoinDisplay.children[1].remove();
            }, 1500);
        }
        coinCount.innerText = coins++;
        addCoinsTop.innerText = " +"+amount--;
        coinsEarnedCount.innerText = earnedCoins++;
    }, 50);
    setTimeout(() => {
        coinCount.style.color = "rgba(201, 164, 0, 1)";
        coinsEarnedCount.style.color = "rgba(201, 164, 0, 1)";
        addCoinsTop.style.opacity = "100%";
        addCoinsTop.style.top = "0%";
        addCoinsTop.style.color = "rgba(201, 164, 0, 1)";
    }, 50);
    setTimeout(() => {
        coinCount.style.removeProperty("color");
        coinsEarnedCount.style.removeProperty("color");
    }, 350);
}
function earnExpAnimation(amount) {
    let topExpDisplay = document.getElementById("expBar");
    let expCount = document.getElementById("playerExpCount");
    let expEarnedCount = document.getElementById("expEarnedCount");
    let addExpTop = document.createElement("p");
    addExpTop.classList.add("coin-exp-incrementor");
    topExpDisplay.appendChild(addExpTop);

    let earnedExp = playerExpEarned-amount;
    let exp = players[0].exp + earnedExp;
    let counterIncrAnim = setInterval(() => {
        if (amount <= 0) {
            clearInterval(counterIncrAnim);
            addExpTop.style.opacity = "0%";
            setTimeout(() => {
                topExpDisplay.children[1].remove();
            }, 1500);
        }
        expCount.innerText = exp++;
        addExpTop.innerText = " +"+amount--;
        expEarnedCount.innerText = earnedExp++;
    }, 50);
    setTimeout(() => {
        expCount.style.color = "rgba(0, 201, 94, 1)";
        expEarnedCount.style.color = "rgba(0, 201, 94, 1)";
        addExpTop.style.opacity = "100%";
        addExpTop.style.top = "0%";
        addExpTop.style.color = "rgba(0, 201, 94, 1)";
    }, 50);
    setTimeout(() => {
        expCount.style.removeProperty("color");
        expEarnedCount.style.removeProperty("color");
    }, 350);
}

// Export all game functions to window for global access
if (typeof window !== 'undefined') {
    window.generateFloor = generateFloor;
    window.updateHPBar = updateHPBar;
    window.updateFloorCount = updateFloorCount;
    window.buildInventoryBarAndBackpack = buildInventoryBarAndBackpack;
    window.renderMap = renderMap;
    window.updateCoinCount = updateCoinCount;
    window.updateExpCount = updateExpCount;
    window.openChestPopup = openChestPopup;
    window.closeChestPopup = closeChestPopup;
    window.enterPortalPopup = enterPortalPopup;
    window.closePortalPopup = closePortalPopup;
    window.enterDoorPopup = enterDoorPopup;
    window.closeDoorPopup = closeDoorPopup;
    window.nextFloor = nextFloor;
    window.initCombat = initCombat;
    window.startGameLoop = startGameLoop;
    window.players = players;
    window.dungeonMap = dungeonMap;
    window.playerX = playerX;
    window.playerY = playerY;
    window.playerYBuffer = playerYBuffer;
    window.playerXOld = playerXOld;
    window.playerYOld = playerYOld;
    window.playerCh = playerCh;
    window.playerMovements = playerMovements;
    window.floorLevel = floorLevel;
    window.monstersDefeatedCount = monstersDefeatedCount;
    window.playerCoinsEarned = playerCoinsEarned;
    window.playerExpEarned = playerExpEarned;
    window.gameUpdateInterval = gameUpdateInterval;
}