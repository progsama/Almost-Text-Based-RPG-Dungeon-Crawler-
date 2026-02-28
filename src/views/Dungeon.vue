<template>
  <div class="dungeon-game-wrapper">
    <div id="HUD">
      <div style="display: flex">
        <div id="profilePic"></div>
        <div
          style="display: flex; flex-direction: column; justify-content: center"
        >
          <p id="playerName" style="margin-block-end: 10px">Loading...</p>
          <div id="hp">
            <p style="position: absolute; padding-inline-start: 10px">
              HP <span class="playerHP">100</span>
            </p>
            <div id="healthBarContainer">
              <pre id="playerHPBar" class="hpBar" style="width: 100%"></pre>
            </div>
          </div>
        </div>
      </div>
      <div style="display: flex">
        <div class="HUD-right" style="margin-inline-end: 30px">
          <p>Weapon: <span id="playerWeapon">Bare Fists</span></p>
          <p>Armour: <span id="playerArmour">None</span></p>
        </div>
        <div class="HUD-right">
          <div id="coinBar">
            <p>Coin <span id="playerCoinCount">0</span></p>
          </div>
          <div id="expBar">
            <p>Exp <span id="playerExpCount">0</span></p>
          </div>
        </div>
      </div>
    </div>

    <div
      id="narrator-game-backpack"
      style="display: grid; grid-template-columns: 18% 64% 18%"
    >
      <div id="narratorContainer">
        <div id="narratorBox" class="fade">
          <p>The dungeon layout changes as with always</p>
          <p>You enter the dungeon.</p>
        </div>
      </div>
      <div id="dungeonMapContainer">
        <div id="mapActionButtonsContainer">
          <button
            id="chestButton"
            style="display: none"
            @click="openChestPopup"
          >
            Open Chest
          </button>
          <button
            id="portalButton"
            style="display: none"
            @click="enterPortalPopup"
          >
            Enter Portal
          </button>
          <button id="doorButton" style="display: none" @click="enterDoorPopup">
            Enter Doors
          </button>
          <button
            id="fightMonsterButton"
            style="display: none"
            @click="initCombat"
          >
            Join Fight
          </button>
        </div>

        <div id="dungeonMap" class="map"></div>
        <div id="combatScreen" class="darken" style="display: none">
          <div class="popup">
            <div class="fightContainer">
              <div id="playersContainer" style="width: 200px"></div>

              <div id="monstersContainer"></div>
            </div>
            <fieldset id="inventoryBar">
              <legend style="font-size: medium">Items</legend>
            </fieldset>
          </div>
        </div>
        <div id="chestPopup" style="display: none">
          <div class="popup">
            <div>
              <button class="closeBtn" @click="closeChestPopup">Close</button>
            </div>
            <div class="chest">
              <pre>
      ===================================================      </pre
              >
              <pre>
     || ___________________|_-----_|___________________ ||     </pre
              >
              <pre>
    || |▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒| ||    </pre
              >
              <pre>
    || |▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒| ||    </pre
              >
              <p class="chestHeader">Chest</p>
              <div id="chestContainer">
                <div class="chestItemContainer" v-for="n in 12" :key="n"></div>
              </div>
              <pre>
  //▒▒|░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░|▒▒\\  </pre
              >
              <pre>
 //▒▒▒|░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░|▒▒▒\\ </pre
              >
              <pre>
 ============================================================= </pre
              >
              <pre>
||-------------------------|  [ ]  |-------------------------||</pre
              >
              <pre>
||                          \_____/                          ||</pre
              >
              <pre>
||-----------------------------------------------------------||</pre
              >
            </div>
          </div>
          <div class="darken" @click="closeChestPopup"></div>
        </div>
        <div id="portalPopup" style="display: none">
          <div class="popup">
            <p class="portalHeader">Portal</p>
            <div class="portal">
              <pre>  ______    _-=================-_    ______  </pre>
              <pre> |[| ||]__--=====================--__[|| |]| </pre>
              <pre>  || ||===''▒▒▒░░▒▒▒▒▒▒▒▒░░░░░▒▒▒''===|| ||  </pre>
              <pre>  || ||=||▒▒░░▒░░░░▒▒░░░▒▒▒▒▒▒▒░░▒▒||=|| ||  </pre>
              <pre>   | || |▒░▒░░░▒▒▒▒▒▒▒▒▒▒▒▒░░▒▒▒▒▒░▒| || |   </pre>
              <pre>   ||| |▒░▒░▒▒▒▒░░░░▒▒▒▒▒▒▒▒▒▒░▒▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒▒░░░▒▒▒░▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒░▒▒▒▒▒▒░▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒░▒▒▒▒▒▒░▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒░▒▒▒▒▒▒░▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒▒▒▒▒░░░▒▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   ||| |▒░▒░▒▒▒░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░▒▒▒░▒| |||   </pre>
              <pre>   /|| |▒░▒░▒▒▒▒░▒▒▒▒▒▒▒▒▒▒▒▒░░▒▒▒▒░▒| ||\   </pre>
              <pre>   | |||▒░▒░░▒▒▒▒▒░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░▒||| |   </pre>
              <pre>  ||| ||▒░▒▒▒▒▒░░░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒|| |||  </pre>
              <pre> |[| \|]|░░▒▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░▒▒|[|/ |]| </pre>
              <pre>_|[ | ||]=_░░░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒_=[|| | ]|_</pre>
            </div>
            <p>Exit Dungeon?</p>
            <div class="portalButtonsContainer">
              <button @click="exitDungeon">Exit</button>
              <button @click="closePortalPopup">Back</button>
            </div>
          </div>
          <div class="darken" @click="closePortalPopup"></div>
        </div>
        <div id="doorPopup" style="display: none">
          <div class="popup">
            <p>Descend to the next floor?</p>
            <div class="portalButtonsContainer">
              <button @click="nextFloor">Enter</button>
              <button @click="closeDoorPopup">Back</button>
            </div>
          </div>
          <div class="darken" @click="closeDoorPopup"></div>
        </div>
      </div>
      <div style="display: flex; flex-direction: column">
        <div id="backpackContainer">
          <p style="margin-block-end: 20px">Backpack</p>
        </div>
        <div id="legend">
          <p style="margin-block-end: 20px">Legend</p>
          <p class="legend-items">□: chest</p>
          <p class="legend-items">◊: portal</p>
          <p class="legend-items">●: monster(s)</p>
        </div>
        <div id="scoreContainer">
          <p style="margin-block-end: 20px">Current Expedition Status</p>
          <p class="score-stats">Floor: <span id="floorCount">0</span></p>
          <p class="score-stats">
            Coins Earned: <span id="coinsEarnedCount">0</span>
          </p>
          <p class="score-stats">
            Exp Earned: <span id="expEarnedCount">0</span>
          </p>
          <p class="score-stats">
            Monsters defeated: <span id="monstersDefeatedCount">0</span>
          </p>
        </div>
      </div>
    </div>
    <div id="deathScreen" style="display: none">
      <h1 class="noselect">YOU DIED</h1>
      <button id="returnToHomeBtn" @click="returnToLobby" style="display: none">
        Return to Lobby
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useGameStore } from "../stores/game";
import api from "../utils/api";
import "../game/dungeonGame.css";

const router = useRouter();
const authStore = useAuthStore();
const gameStore = useGameStore();

let gameInitialized = false;
let saveInterval = null;
let syncDeepestLevelInterval = null;
let gameScriptsLoaded = false;
const componentKey = ref(0);

// Expose functions to window for game script
const openChestPopup = () => {
  if (window.openChestPopup) window.openChestPopup();
};

const enterPortalPopup = () => {
  if (window.enterPortalPopup) window.enterPortalPopup();
};

const enterDoorPopup = () => {
  if (window.enterDoorPopup) window.enterDoorPopup();
};

const initCombat = () => {
  if (window.initCombat) window.initCombat();
};

const closeChestPopup = () => {
  if (window.closeChestPopup) window.closeChestPopup();
};

const closePortalPopup = () => {
  if (window.closePortalPopup) window.closePortalPopup();
};

const closeDoorPopup = () => {
  if (window.closeDoorPopup) window.closeDoorPopup();
};

const nextFloor = () => {
  if (window.nextFloor) window.nextFloor();
};

const exitDungeon = async () => {
  try {
    const saveResult = await saveGameProgress();
    if (saveResult && !saveResult.success) {
      console.error("Save failed:", saveResult.error);
      alert(
        `Warning: Failed to save your progress: ${saveResult.error || "Unknown error"}. Your coins and experience may not have been saved.`,
      );
    }
    // Small delay to ensure database update completes
    await new Promise((resolve) => setTimeout(resolve, 200));
    router.push("/lobby");
  } catch (error) {
    console.error("Error saving progress before exit:", error);
    // Still navigate even if save fails, but warn user
    alert(
      "Warning: There may have been an issue saving your progress. Your coins and experience may not have been saved.",
    );
    router.push("/lobby");
  }
};

const returnToLobby = async () => {
  // Save progress even on death so player keeps earned coins/exp
  try {
    const saveResult = await saveGameProgress();
    if (saveResult && !saveResult.success) {
      console.error("Save failed:", saveResult.error);
      alert(
        `Warning: Failed to save your progress: ${saveResult.error || "Unknown error"}. Your coins and experience may not have been saved.`,
      );
    }
    // Small delay to ensure database update completes
    await new Promise((resolve) => setTimeout(resolve, 200));
    router.push("/lobby");
  } catch (error) {
    console.error("Error saving progress on death:", error);
    // Still navigate even if save fails, but warn user
    alert(
      "Warning: There may have been an issue saving your progress. Your coins and experience may not have been saved.",
    );
    router.push("/lobby");
  }
};

// Save game progress to API
const saveGameProgress = async () => {
  try {
    // Get current stats from store to access base deepest level
    const currentStats = gameStore.playerStats;

    // Get base stats from gameState (set when game starts)
    const baseCoins =
      window.gameState?.baseCoins ||
      window.gameState?.coins ||
      window.players?.[0]?.coin ||
      0;
    const baseExp =
      window.gameState?.baseExp ||
      window.gameState?.exp ||
      window.players?.[0]?.exp ||
      0;

    // Get earned amounts - the game script tracks these
    // Try multiple sources to ensure we get the correct value
    let coinsEarned = 0;
    let expEarned = 0;

    // First priority: Get from the "Coins Earned" and "Exp Earned" display elements
    // These show the exact amount earned during this session
    const coinsEarnedEl = document.getElementById("coinsEarnedCount");
    const expEarnedEl = document.getElementById("expEarnedCount");

    if (coinsEarnedEl && coinsEarnedEl.innerText) {
      const earned =
        parseInt(coinsEarnedEl.innerText?.replace(/[^0-9]/g, "")) || 0;
      if (earned > 0) {
        coinsEarned = earned;
      }
    }

    if (expEarnedEl && expEarnedEl.innerText) {
      const earned =
        parseInt(expEarnedEl.innerText?.replace(/[^0-9]/g, "")) || 0;
      if (earned > 0) {
        expEarned = earned;
      }
    }

    // Second priority: Try window variables (set by game script)
    if (
      coinsEarned === 0 &&
      window.playerCoinsEarned !== undefined &&
      window.playerCoinsEarned !== null
    ) {
      coinsEarned = window.playerCoinsEarned;
    }
    if (
      expEarned === 0 &&
      window.playerExpEarned !== undefined &&
      window.playerExpEarned !== null
    ) {
      expEarned = window.playerExpEarned;
    }

    // Fallback: Calculate from displayed total values if other sources aren't available
    const coinCountEl = document.getElementById("playerCoinCount");
    const expCountEl = document.getElementById("playerExpCount");

    if (coinsEarned === 0 && coinCountEl) {
      const displayedTotal =
        parseInt(coinCountEl.innerText?.replace(/[^0-9]/g, "")) || 0;
      if (displayedTotal > 0 && displayedTotal >= baseCoins) {
        coinsEarned = displayedTotal - baseCoins;
      }
    }

    if (expEarned === 0 && expCountEl) {
      const displayedTotal =
        parseInt(expCountEl.innerText?.replace(/[^0-9]/g, "")) || 0;
      if (displayedTotal > 0 && displayedTotal >= baseExp) {
        expEarned = displayedTotal - baseExp;
      }
    }

    // Calculate totals (base + earned)
    const totalCoins = baseCoins + coinsEarned;
    const totalExp = baseExp + expEarned;

    // Get deepest level reached - compare current floor with base deepest level
    const baseDeepestLevel =
      window.gameState?.deepestLevel || currentStats?.deepestLevel || 0;

    // Get current floor level from multiple sources
    let currentFloorLevel = window.floorLevel || 0;

    // Check DOM element as most reliable source
    const floorCountEl = document.getElementById("floorCount");
    if (floorCountEl && floorCountEl.innerText) {
      const domFloorLevel =
        parseInt(floorCountEl.innerText?.replace(/[^0-9]/g, "")) || 0;
      if (domFloorLevel > currentFloorLevel) {
        currentFloorLevel = domFloorLevel;
      }
    }

    // Also check gameState in case it was updated by the override
    if (
      window.gameState?.deepestLevel &&
      window.gameState.deepestLevel > currentFloorLevel
    ) {
      currentFloorLevel = window.gameState.deepestLevel;
    }

    // Deepest level is the maximum of base deepest level and current floor reached
    // Note: floorLevel 0 = Floor 1, floorLevel 1 = Floor 2, etc.
    // So we need to add 1 to get the actual floor number, OR just use floorLevel as-is
    // The game displays "Floor: X" where X = floorLevel + 1, but we store floorLevel directly
    const deepestLevel = Math.max(baseDeepestLevel, currentFloorLevel);

    console.log("Deepest level calculation:", {
      baseDeepestLevel,
      currentFloorLevel,
      windowFloorLevel: window.floorLevel,
      gameStateDeepestLevel: window.gameState?.deepestLevel,
      finalDeepestLevel: deepestLevel,
      floorCountElValue: floorCountEl?.innerText,
    });

    const health = window.gameState?.health || window.players?.[0]?.hp || 100;
    const maxHealth =
      window.gameState?.maxHealth || window.players?.[0]?.hpMax || 100;

    console.log("Saving game progress:", {
      baseCoins,
      coinsEarned,
      totalCoins,
      baseExp,
      expEarned,
      totalExp,
      deepestLevel,
      windowPlayerCoinsEarned: window.playerCoinsEarned,
      windowPlayerExpEarned: window.playerExpEarned,
    });

    // Only save if we have valid data
    if (totalCoins >= 0 && totalExp >= 0) {
      // Update stats with totals
      // Always send deepestLevel, even if 0, so backend can update it if needed
      const response = await api.put("/game/stats", {
        coins: totalCoins,
        exp: totalExp,
        deepestLevel: deepestLevel, // Send even if 0 - backend will only update if greater
        health: health,
        maxHealth: maxHealth,
      });

      console.log("Sent deepestLevel to backend:", deepestLevel);

      console.log("Save response:", response.data);

      // Verify the save was successful
      if (!response.data || !response.data.success) {
        throw new Error("Save failed: Server did not confirm success");
      }

      // Verify the coins were actually saved
      if (response.data.stats && response.data.stats.coins !== totalCoins) {
        console.warn(
          "Coin mismatch! Sent:",
          totalCoins,
          "Received:",
          response.data.stats.coins,
        );
      }

      // Update leaderboard if new deepest level (always update, backend will check if it's deeper)
      if (deepestLevel >= 0) {
        await api.post("/game/leaderboard/update", { deepestLevel });
      }

      // Refresh game store to get updated stats
      await gameStore.fetchPlayerStats();

      console.log(
        "Game progress saved successfully. Coins:",
        totalCoins,
        "Exp:",
        totalExp,
      );
      return { success: true, coins: totalCoins, exp: totalExp };
    } else {
      console.warn("Invalid coin/exp values, skipping save:", {
        totalCoins,
        totalExp,
      });
      return { success: false, error: "Invalid values" };
    }
  } catch (error) {
    console.error("Failed to save game progress:", error);
    console.error("Error details:", error.response?.data || error.message);
    return { success: false, error: error.message || "Save failed" };
  }
};

onMounted(async () => {
  console.log("Dungeon component mounted - key:", componentKey.value);
  // Force remount by incrementing key
  componentKey.value++;

  try {
    // Fetch player stats and inventory
    await gameStore.fetchPlayerStats();
    await gameStore.fetchInventory();
    const stats = gameStore.playerStats;
    const inventory = gameStore.inventory;
    const user = authStore.user;

    // Find equipped items from inventory
    const equippedWeapon = inventory.find(
      (item) => item.equipped && item.type === "weapon",
    );
    const equippedArmor = inventory.find(
      (item) => item.equipped && item.type === "armor",
    );

    // Get stat bonuses from equipped items
    const weaponBonus = equippedWeapon?.statBonus || {};
    const armorBonus = equippedArmor?.statBonus || {};

    // Calculate base stats with item bonuses
    const baseAtk = 69;
    const baseArmor = 20;
    const baseCrit = 20;
    const baseAccu = 75;
    const baseCd = 0.7;

    // Apply weapon bonuses
    const weaponAtk = weaponBonus.attack || weaponBonus.damage || 0;
    const weaponCrit = weaponBonus.crit || 0;
    const weaponAccu = weaponBonus.accuracy || 0;
    const weaponCd = weaponBonus.cooldown || 0;

    // Apply armor bonuses
    const armorDef = armorBonus.defense || 0;

    // Calculate final stats
    const finalAtk = baseAtk + weaponAtk;
    const finalArmor = baseArmor + armorDef;
    const finalCrit = baseCrit + weaponCrit;
    const finalAccu = baseAccu + weaponAccu;
    const finalCd = baseCd - (weaponCd || 0); // Cooldown reduction

    // Get equipped item names
    const weaponName = equippedWeapon?.name || "Bare Fists";
    const armorName = equippedArmor?.name || "None";

    // Force complete reset - clear all game-related window variables
    // This ensures a fresh start every time the component mounts
    if (typeof window !== "undefined") {
      // Clear game state
      window.dungeonMap = [];
      window.monsterArray = [];
      window.chestsArray = [];
      window.playerCoinsEarned = 0;
      window.playerExpEarned = 0;
      window.monstersDefeatedCount = 0;
      window.floorLevel = 0;
      window.freeze = false;
      window.gameover = false;
      window.bossFight = false;
      window.doorRoomNum = 0;
      window.doorRoomNumOld = 0;
      window.portalCounter = 0;

      // Reset game initialization flags
      gameInitialized = false;
    }

    // Initialize players array if it doesn't exist
    if (!window.players) {
      window.players = [
        {
          num: 0,
          characterModel: 0,
          username: user?.username || "Player",
          equippedWeapon: weaponName,
          equippedArmor: armorName,
          hp: stats.health || 100,
          hpMax: stats.maxHealth || 100,
          armor: finalArmor,
          atk: finalAtk,
          crit: finalCrit,
          baseCrit: baseCrit,
          accu: finalAccu,
          baseAccu: baseAccu,
          cd: Math.max(0.1, finalCd), // Ensure cooldown doesn't go below 0.1
          baseCd: baseCd,
          exp: stats.exp || 0,
          coin: stats.coins || 0,
          backpack: [
            {
              itemId: 0,
              item: "Health Potion",
              remaining: 4,
              total: 4,
              inCooldown: false,
            },
            {
              itemId: 1,
              item: "Speed Potion",
              remaining: 2,
              total: 2,
              inCooldown: false,
            },
            {
              itemId: 2,
              item: "Luck Potion",
              remaining: 2,
              total: 2,
              inCooldown: false,
            },
            {
              itemId: 3,
              item: "Escape Crystal",
              remaining: 1,
              total: 1,
              inCooldown: false,
            },
          ],
        },
      ];
    } else if (window.players[0]) {
      // Update existing player data with equipped items
      window.players[0].username = user?.username || "Player";
      window.players[0].coin = stats.coins || 0;
      window.players[0].exp = stats.exp || 0;
      window.players[0].hp = stats.health || 100;
      window.players[0].hpMax = stats.maxHealth || 100;
      window.players[0].equippedWeapon = weaponName;
      window.players[0].equippedArmor = armorName;
      window.players[0].armor = finalArmor;
      window.players[0].atk = finalAtk;
      window.players[0].crit = finalCrit;
      window.players[0].accu = finalAccu;
      window.players[0].cd = Math.max(0.1, finalCd);
    }

    // Initialize game variables if they don't exist
    if (window.numOfRows === undefined) window.numOfRows = 5;
    if (window.numOfCols === undefined) window.numOfCols = 5;
    if (window.playerCoinsEarned === undefined) window.playerCoinsEarned = 0;
    if (window.playerExpEarned === undefined) window.playerExpEarned = 0;
    if (window.floorLevel === undefined) window.floorLevel = 0;

    // Set initial game state - store base values for reference when saving
    window.gameState = {
      coins: stats.coins || 0,
      exp: stats.exp || 0,
      baseCoins: stats.coins || 0, // Store base coins to add earned coins later
      baseExp: stats.exp || 0, // Store base exp to add earned exp later
      deepestLevel: stats.deepestLevel || 0,
      health: stats.health || 100,
      maxHealth: stats.maxHealth || 100,
    };

    // Override exitDungeon function in game script to save progress
    const originalExitDungeon = window.exitDungeon;
    window.exitDungeon = async () => {
      await saveGameProgress();
      if (originalExitDungeon) originalExitDungeon();
      else router.push("/lobby");
    };

    // Override updateCoinCount to track coins
    const originalUpdateCoinCount = window.updateCoinCount;
    window.updateCoinCount = (amount) => {
      if (originalUpdateCoinCount) originalUpdateCoinCount(amount);
      if (window.gameState) {
        window.gameState.coins = (window.gameState.coins || 0) + amount;
      }
    };

    // Override updateExpCount to track exp
    const originalUpdateExpCount = window.updateExpCount;
    window.updateExpCount = (amount) => {
      if (originalUpdateExpCount) originalUpdateExpCount(amount);
      if (window.gameState) {
        window.gameState.exp = (window.gameState.exp || 0) + amount;
      }
    };

    // Override updateFloorCount to track deepest level
    const originalUpdateFloorCount = window.updateFloorCount;
    window.updateFloorCount = () => {
      // Call original first to increment floorLevel
      if (originalUpdateFloorCount) originalUpdateFloorCount();

      // Get the updated floor level (check both window and game script's local variable)
      // The game script syncs floorLevel to window.floorLevel, but we need to check after increment
      let currentFloorLevel = window.floorLevel || 0;

      // Also check the DOM element as a fallback
      const floorCountEl = document.getElementById("floorCount");
      if (floorCountEl && floorCountEl.innerText) {
        const domFloorLevel =
          parseInt(floorCountEl.innerText?.replace(/[^0-9]/g, "")) || 0;
        if (domFloorLevel > currentFloorLevel) {
          currentFloorLevel = domFloorLevel;
          window.floorLevel = currentFloorLevel;
        }
      }

      if (window.gameState) {
        const baseDeepestLevel = window.gameState.deepestLevel || 0;
        // Update deepest level if current floor is deeper
        if (currentFloorLevel > baseDeepestLevel) {
          window.gameState.deepestLevel = currentFloorLevel;
          console.log(
            "New deepest level reached:",
            currentFloorLevel,
            "Previous:",
            baseDeepestLevel,
          );
        }
      }
    };

    // Set up exit handler
    window.onExitDungeon = exitDungeon;

    // Note: Player initialization is already done above with equipped items
    // This block is kept for compatibility but should not be needed
    if (window.players && window.players[0]) {
      // Ensure equipped items are set (in case this runs before the main init)
      if (
        !window.players[0].equippedWeapon ||
        window.players[0].equippedWeapon === "Bare Fists"
      ) {
        window.players[0].equippedWeapon = weaponName;
        window.players[0].equippedArmor = armorName;
        window.players[0].armor = finalArmor;
        window.players[0].atk = finalAtk;
        window.players[0].crit = finalCrit;
        window.players[0].accu = finalAccu;
        window.players[0].cd = Math.max(0.1, finalCd);
      }
    }

    // Initialize game variables if they don't exist
    if (window.numOfRows === undefined) window.numOfRows = 5;
    if (window.numOfCols === undefined) window.numOfCols = 5;
    if (window.playerCoinsEarned === undefined) window.playerCoinsEarned = 0;
    if (window.playerExpEarned === undefined) window.playerExpEarned = 0;
    if (window.floorLevel === undefined) window.floorLevel = 0;

    // Reset game state for fresh start EVERY TIME
    // Clear any existing game state that might interfere
    window.dungeonMap = [];
    if (window.monsterArray) window.monsterArray = [];
    if (window.chestsArray) window.chestsArray = [];
    window.playerCoinsEarned = 0;
    window.playerExpEarned = 0;
    window.monstersDefeatedCount = 0;
    window.floorLevel = 0;
    window.freeze = false;
    window.gameover = false;
    window.bossFight = false;
    window.doorRoomNum = 0;
    window.doorRoomNumOld = 0;
    window.portalCounter = 0;

    // Clear the map element if it exists
    const mapEl = document.getElementById("dungeonMap");
    if (mapEl) {
      mapEl.innerHTML = "";
    }

    // Load game scripts - import them as modules
    // Scripts are cached by Vite, but we always re-initialize
    const loadGameScripts = async () => {
      try {
        // Always import scripts (Vite will cache them, but ensures they're available)
        await import("../game/playerDesigns.js");
        await import("../game/itemModels.js");
        await import("../game/monsterDesigns.js");
        await import("../game/mapRoomDesigns.js");
        await import("../game/bossRoomDesigns.js");
        await import("../game/dungeonGamePrototype.js");

        if (!gameScriptsLoaded) {
          gameScriptsLoaded = true;
          console.log("Game scripts loaded successfully");
        }

        console.log("initGame available:", typeof window.initGame);
        console.log("players available:", window.players);
        console.log("generateFloor available:", typeof window.generateFloor);

        // Wait for next tick to ensure DOM is ready, then initialize game
        // Use a longer timeout to ensure everything is ready
        setTimeout(() => {
          if (window.initGame) {
            console.log("Calling initGame...");
            try {
              // Always call initGame, even if called before
              window.initGame();
              gameInitialized = true;
              console.log("initGame called successfully");
            } catch (error) {
              console.error("Error in initGame:", error);
              console.error("Error stack:", error.stack);
            }
          } else {
            console.error("initGame function not found on window");
            console.log(
              "Available window functions:",
              Object.keys(window).filter(
                (k) =>
                  k.includes("Game") ||
                  k.includes("init") ||
                  k.includes("generate"),
              ),
            );
          }
        }, 300);
      } catch (error) {
        console.error("Failed to load game scripts:", error);
        console.error("Error details:", error.stack);
      }
    };

    loadGameScripts();

    // Auto-save every 30 seconds
    saveInterval = setInterval(saveGameProgress, 30000);

    // Also periodically sync deepest level from DOM to gameState
    syncDeepestLevelInterval = setInterval(() => {
      const floorCountEl = document.getElementById("floorCount");
      if (floorCountEl && floorCountEl.innerText && window.gameState) {
        const currentFloor =
          parseInt(floorCountEl.innerText?.replace(/[^0-9]/g, "")) || 0;
        const currentDeepest = window.gameState.deepestLevel || 0;
        if (currentFloor > currentDeepest) {
          window.gameState.deepestLevel = currentFloor;
          window.floorLevel = currentFloor; // Also sync to window.floorLevel
          console.log("Synced deepest level from DOM:", currentFloor);
        }
      }
    }, 5000); // Check every 5 seconds

    // Save on page unload
    window.addEventListener("beforeunload", saveGameProgress);
  } catch (error) {
    console.error("Failed to initialize game:", error);
  }
});

onBeforeUnmount(() => {
  console.log("Dungeon component before unmount - saving progress");
  // Save progress before leaving
  saveGameProgress();
});

onUnmounted(() => {
  console.log("Dungeon component unmounting - cleaning up");
  // Cleanup
  if (saveInterval) {
    clearInterval(saveInterval);
    saveInterval = null;
  }
  if (syncDeepestLevelInterval) {
    clearInterval(syncDeepestLevelInterval);
    syncDeepestLevelInterval = null;
  }
  window.removeEventListener("beforeunload", saveGameProgress);

  // Clear game state when leaving
  if (typeof window !== "undefined") {
    // Stop any game loops/intervals
    if (window.gameUpdateInterval) {
      clearInterval(window.gameUpdateInterval);
      window.gameUpdateInterval = null;
    }

    // Stop player movement
    if (window.playerMovements) {
      window.playerMovements.up = false;
      window.playerMovements.down = false;
      window.playerMovements.left = false;
      window.playerMovements.right = false;
    }

    // Remove resize listener
    if (window.dungeonMapBorderSize) {
      window.removeEventListener("resize", window.dungeonMapBorderSize);
    }

    // Clear the map element
    const mapEl = document.getElementById("dungeonMap");
    if (mapEl) {
      mapEl.innerHTML = "";
    }

    // Reset flags
    gameInitialized = false;
    // Keep gameScriptsLoaded = true (scripts are cached by Vite)
    // But reset all game state variables
    window.dungeonMap = [];
    if (window.monsterArray) window.monsterArray = [];
    if (window.chestsArray) window.chestsArray = [];
  }
});
</script>

<style scoped>
.dungeon-game-wrapper {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #ececec;
}
</style>
