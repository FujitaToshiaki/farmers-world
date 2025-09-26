import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { GameState, Player, MapTile, Direction, GameCalendar } from '../../types/game';
import { createInitialMap, TILE_SIZE } from '../gameEngine';

interface FarmGameState {
  gameState: GameState | null;
  isInitialized: boolean;
  pressedKeys: Set<string>;
  isPaused: boolean;
  showStartModal: boolean;
  selectedArea: string;
  
  // Actions
  initializeGame: () => void;
  updateGame: () => void;
  handleKeyDown: (key: string) => void;
  handleKeyUp: (key: string) => void;
  handleCanvasClick: (tileX: number, tileY: number) => void;
  movePlayer: (direction: Direction) => void;
  plantSeed: (x: number, y: number) => void;
  harvestCrop: (x: number, y: number) => void;
  removeWeed: (x: number, y: number) => void;
  setLastAction: (action: string) => void;
  updateCropsAndWeeds: () => void;
  updateCalendar: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  showStartScreen: () => void;
  hideStartScreen: () => void;
  selectArea: (area: string) => void;
  endGame: () => void;
}

export const useFarmGame = create<FarmGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: null,
    isInitialized: false,
    pressedKeys: new Set<string>(),
    isPaused: false,
    showStartModal: true,
    selectedArea: '',

    initializeGame: () => {
      console.log('Initializing farm game...');
      
      const initialPlayer: Player = {
        x: 5,
        y: 5,
        direction: 'down',
        isMoving: false,
        animationTimer: 0
      };

      const initialCalendar: GameCalendar = {
        month: 4, // Start in April
        monthName: '4月',
        lastUpdate: Date.now()
      };

      const initialGameState: GameState = {
        player: initialPlayer,
        map: createInitialMap(),
        inventory: {
          soybeans: 0,
          seeds: 10,
          money: 100
        },
        stats: {
          totalHarvested: 0,
          weedsRemoved: 0,
          seedsPlanted: 0
        },
        lastAction: null,
        gameTime: 0,
        calendar: initialCalendar
      };

      set({ 
        gameState: initialGameState,
        isInitialized: true 
      });

      console.log('Farm game initialized successfully');
    },

    updateGame: () => {
      const { gameState, pressedKeys } = get();
      if (!gameState) return;

      // Handle continuous movement
      let moved = false;
      if (pressedKeys.has('ArrowUp') || pressedKeys.has('KeyW')) {
        get().movePlayer('up');
        moved = true;
      } else if (pressedKeys.has('ArrowDown') || pressedKeys.has('KeyS')) {
        get().movePlayer('down');
        moved = true;
      } else if (pressedKeys.has('ArrowLeft') || pressedKeys.has('KeyA')) {
        get().movePlayer('left');
        moved = true;
      } else if (pressedKeys.has('ArrowRight') || pressedKeys.has('KeyD')) {
        get().movePlayer('right');
        moved = true;
      }

      // Update player movement state and animation
      set((state) => {
        if (!state.gameState) return {};
        
        const player = state.gameState.player;
        return {
          gameState: {
            ...state.gameState,
            player: {
              ...player,
              isMoving: moved,
              animationTimer: moved ? player.animationTimer + 1 : 0
            }
          }
        };
      });

      // Update game time
      set((state) => ({
        gameState: state.gameState ? {
          ...state.gameState,
          gameTime: state.gameState.gameTime + 1
        } : null
      }));

      // Update calendar and grow crops and spawn weeds occasionally (only if not paused)
      if (!get().isPaused && gameState.gameTime % 50 === 0) { // Every 5 seconds
        get().updateCalendar();
        get().updateCropsAndWeeds();
      }

      // Clear last action after a delay
      if (gameState.lastAction && gameState.gameTime % 20 === 0) {
        set((state) => ({
          gameState: state.gameState ? {
            ...state.gameState,
            lastAction: null
          } : null
        }));
      }
    },

    handleKeyDown: (key: string) => {
      console.log('Key down:', key);
      set((state) => {
        const newPressedKeys = new Set(state.pressedKeys);
        newPressedKeys.add(key);
        return { pressedKeys: newPressedKeys };
      });
    },

    handleKeyUp: (key: string) => {
      console.log('Key up:', key);
      set((state) => {
        const newPressedKeys = new Set(state.pressedKeys);
        newPressedKeys.delete(key);
        return { pressedKeys: newPressedKeys };
      });
    },

    handleCanvasClick: (tileX: number, tileY: number) => {
      const { gameState } = get();
      if (!gameState) return;

      console.log(`Canvas clicked at tile: ${tileX}, ${tileY}`);

      // Check if tile is within map bounds
      if (tileX < 0 || tileX >= gameState.map.width || 
          tileY < 0 || tileY >= gameState.map.height) {
        return;
      }

      const tile = gameState.map.tiles[tileY][tileX];

      // Handle different click actions based on tile state
      if (tile.weed) {
        get().removeWeed(tileX, tileY);
      } else if (tile.crop && tile.crop.stage === 'mature') {
        get().harvestCrop(tileX, tileY);
      } else if (tile.type === 'soil' && !tile.crop && gameState.inventory.seeds > 0) {
        get().plantSeed(tileX, tileY);
      }
    },

    movePlayer: (direction: Direction) => {
      set((state) => {
        if (!state.gameState) return {};

        const player = state.gameState.player;
        let newX = player.x;
        let newY = player.y;

        switch (direction) {
          case 'up':
            newY = Math.max(0, player.y - 1);
            break;
          case 'down':
            newY = Math.min(state.gameState.map.height - 1, player.y + 1);
            break;
          case 'left':
            newX = Math.max(0, player.x - 1);
            break;
          case 'right':
            newX = Math.min(state.gameState.map.width - 1, player.x + 1);
            break;
        }

        // Check if the new position is valid (not water or tree)
        const targetTile = state.gameState.map.tiles[newY][newX];
        if (targetTile.type === 'water' || targetTile.tree) {
          // Can't move into water or trees, just change direction
          return {
            gameState: {
              ...state.gameState,
              player: {
                ...player,
                direction,
                isMoving: false,
                animationTimer: 0
              }
            }
          };
        }

        return {
          gameState: {
            ...state.gameState,
            player: {
              ...player,
              x: newX,
              y: newY,
              direction,
              isMoving: true,
              animationTimer: player.animationTimer + 1
            }
          }
        };
      });
    },

    plantSeed: (x: number, y: number) => {
      set((state) => {
        if (!state.gameState || state.gameState.inventory.seeds <= 0) return {};

        const newMap = { ...state.gameState.map };
        newMap.tiles = newMap.tiles.map(row => [...row]);
        
        const tile = newMap.tiles[y][x];
        console.log(`Attempting to plant seed at (${x}, ${y}), tile type: ${tile.type}, has crop: ${!!tile.crop}`);
        
        if (tile.type === 'soil' && !tile.crop) {
          console.log('Successfully planting seed!');
          tile.crop = {
            type: 'soybean',
            stage: 'seed',
            growthTime: 0
          };

          return {
            gameState: {
              ...state.gameState,
              map: newMap,
              inventory: {
                ...state.gameState.inventory,
                seeds: state.gameState.inventory.seeds - 1
              },
              stats: {
                ...state.gameState.stats,
                seedsPlanted: state.gameState.stats.seedsPlanted + 1
              },
              lastAction: '🌱 たねをうえました！'
            }
          };
        }

        return {};
      });
    },

    harvestCrop: (x: number, y: number) => {
      set((state) => {
        if (!state.gameState) return {};

        const newMap = { ...state.gameState.map };
        newMap.tiles = newMap.tiles.map(row => [...row]);
        
        const tile = newMap.tiles[y][x];
        if (tile.crop && tile.crop.stage === 'mature') {
          const harvestAmount = Math.floor(Math.random() * 3) + 2; // 2-4 soybeans
          tile.crop = null;

          return {
            gameState: {
              ...state.gameState,
              map: newMap,
              inventory: {
                ...state.gameState.inventory,
                soybeans: state.gameState.inventory.soybeans + harvestAmount,
                money: state.gameState.inventory.money + harvestAmount * 5 // $5 per soybean
              },
              stats: {
                ...state.gameState.stats,
                totalHarvested: state.gameState.stats.totalHarvested + harvestAmount
              },
              lastAction: `🌾 だいず${harvestAmount}こしゅうかく！`
            }
          };
        }

        return {};
      });
    },

    removeWeed: (x: number, y: number) => {
      set((state) => {
        if (!state.gameState) return {};

        const newMap = { ...state.gameState.map };
        newMap.tiles = newMap.tiles.map(row => [...row]);
        
        const tile = newMap.tiles[y][x];
        if (tile.weed) {
          tile.weed = false;

          return {
            gameState: {
              ...state.gameState,
              map: newMap,
              stats: {
                ...state.gameState.stats,
                weedsRemoved: state.gameState.stats.weedsRemoved + 1
              },
              lastAction: '🌿 ざっそうをとりました！'
            }
          };
        }

        return {};
      });
    },

    setLastAction: (action: string) => {
      set((state) => ({
        gameState: state.gameState ? {
          ...state.gameState,
          lastAction: action
        } : null
      }));
    },

    updateCropsAndWeeds: () => {
      set((state) => {
        if (!state.gameState) return {};

        const newMap = { ...state.gameState.map };
        newMap.tiles = newMap.tiles.map(row => [...row]);

        // Update crop growth and spawn weeds
        for (let y = 0; y < newMap.height; y++) {
          for (let x = 0; x < newMap.width; x++) {
            const tile = newMap.tiles[y][x];

            // Grow crops (now takes 4 months to mature)
            if (tile.crop) {
              tile.crop.growthTime++;
              console.log(`Crop at (${x}, ${y}) growing: stage=${tile.crop.stage}, growthTime=${tile.crop.growthTime}`);
              
              // Growth timing: 25 seconds total (5 months) - 2 updates to sprout, 5 updates to mature
              if (tile.crop.stage === 'seed' && tile.crop.growthTime >= 2) {
                console.log(`Crop at (${x}, ${y}) growing from seed to sprout!`);
                tile.crop.stage = 'sprout';
              } else if (tile.crop.stage === 'sprout' && tile.crop.growthTime >= 5) {
                console.log(`Crop at (${x}, ${y}) growing from sprout to mature!`);
                tile.crop.stage = 'mature';
              }
            }

            // Randomly spawn weeds on grass tiles
            if (tile.type === 'grass' && !tile.weed && Math.random() < 0.01) {
              tile.weed = true;
            }
          }
        }

        return {
          gameState: {
            ...state.gameState,
            map: newMap
          }
        };
      });
    },

    updateCalendar: () => {
      set((state) => {
        if (!state.gameState) return {};

        const now = Date.now();
        const timeSinceLastUpdate = now - state.gameState.calendar.lastUpdate;
        
        // Advance 1 month every 5 seconds (5000ms)
        if (timeSinceLastUpdate >= 5000) {
          const newMonth = (state.gameState.calendar.month % 12) + 1;
          const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', 
                             '7月', '8月', '9月', '10月', '11月', '12月'];
          
          return {
            gameState: {
              ...state.gameState,
              calendar: {
                month: newMonth,
                monthName: monthNames[newMonth - 1],
                lastUpdate: now
              }
            }
          };
        }
        
        return {};
      });
    },

    pauseGame: () => {
      set({ isPaused: true });
    },

    resumeGame: () => {
      set({ isPaused: false });
      // Update calendar timestamp when resuming to prevent time jump
      set((state) => {
        if (!state.gameState) return {};
        return {
          gameState: {
            ...state.gameState,
            calendar: {
              ...state.gameState.calendar,
              lastUpdate: Date.now()
            }
          }
        };
      });
    },

    resetGame: () => {
      console.log('Resetting game...');
      get().initializeGame();
      set({ isPaused: false });
      
      // Clear all crops and weeds from the map
      set((state) => {
        if (!state.gameState) return {};

        const newMap = { ...state.gameState.map };
        newMap.tiles = newMap.tiles.map(row => 
          row.map(tile => ({
            ...tile,
            crop: null,
            weed: false
          }))
        );

        return {
          gameState: {
            ...state.gameState,
            map: newMap,
            inventory: {
              soybeans: 0,
              seeds: 10,
              money: 100
            },
            stats: {
              totalHarvested: 0,
              weedsRemoved: 0,
              seedsPlanted: 0
            }
          }
        };
      });
    },

    showStartScreen: () => {
      set({ showStartModal: true, isInitialized: false });
    },

    hideStartScreen: () => {
      set({ showStartModal: false });
    },

    selectArea: (area: string) => {
      set({ selectedArea: area });
      // Initialize game with selected area (all areas use same map for now)
      get().initializeGame();
      get().hideStartScreen();
    },

    endGame: () => {
      set({ 
        showStartModal: true, 
        isInitialized: false, 
        isPaused: false,
        selectedArea: '' 
      });
    }
  }))
);
