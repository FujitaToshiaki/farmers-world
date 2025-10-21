# だいず2.0じっしょうデジタルツイン - 設計書

## 1. システム概要

### 1.1 アーキテクチャ
- **アプリケーションタイプ**: Single Page Application (SPA)
- **フロントエンド**: React 18 + TypeScript
- **ビルドツール**: Vite
- **ステート管理**: Zustand (subscribeWithSelector middleware)
- **レンダリング**: HTML5 Canvas (2D)
- **バックエンド**: Express.js (最小限の実装)
- **データベース**: PostgreSQL (Neon) - 将来的な拡張用

### 1.2 技術スタック

#### フロントエンド
```
- React 18.x
- TypeScript 5.x
- Vite (開発サーバー & ビルド)
- Zustand (状態管理)
- HTML5 Canvas API
```

#### スタイリング
```
- Tailwind CSS
- Radix UI コンポーネント
- インラインスタイル（ゲームUI）
- カスタムアニメーション
```

#### バックエンド
```
- Node.js
- Express.js
- tsx (TypeScript実行)
- esbuild (プロダクションビルド)
```

## 2. ディレクトリ構成

```
project/
├── client/
│   ├── public/
│   │   └── textures/          # ゲーム用テクスチャ
│   ├── src/
│   │   ├── components/        # Reactコンポーネント
│   │   │   ├── FarmGame.tsx       # メインゲームコンポーネント
│   │   │   ├── GameCanvas.tsx     # Canvas描画コンポーネント
│   │   │   ├── GameUI.tsx         # ゲームUI
│   │   │   └── StartModal.tsx     # スタート画面モーダル
│   │   ├── lib/
│   │   │   ├── stores/
│   │   │   │   └── useFarmGame.tsx   # ゲームステート管理
│   │   │   ├── gameEngine.ts         # ゲームエンジン
│   │   │   └── mapData.ts            # マップデータ
│   │   ├── types/
│   │   │   └── game.ts               # 型定義
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── index.html
├── server/
│   └── index.ts               # Expressサーバー
└── requirements.md            # 要件定義書
└── design.md                  # 本設計書
```

## 3. データモデル

### 3.1 GameState
```typescript
interface GameState {
  player: Player;              // プレイヤー情報
  map: GameMap;                // マップ情報
  inventory: Inventory;        // インベントリ
  stats: GameStats;            // 統計情報
  lastAction: string;          // 最後のアクション
  calendar: GameCalendar;      // カレンダー情報
}
```

### 3.2 Player
```typescript
interface Player {
  x: number;                   // タイル座標X
  y: number;                   // タイル座標Y
  direction: Direction;        // 向き ('up' | 'down' | 'left' | 'right')
}
```

### 3.3 GameMap
```typescript
interface GameMap {
  width: number;               // マップ幅（タイル数）
  height: number;              // マップ高さ（タイル数）
  tiles: MapTile[][];          // タイル配列
}

interface MapTile {
  type: TileType;              // タイル種類
  crop?: Crop;                 // 作物（任意）
  weed: boolean;               // 雑草フラグ
  building?: Building;         // 建物（任意）
}

type TileType = 'grass' | 'soil' | 'water' | 'path' | 'building';
```

### 3.4 Crop
```typescript
interface Crop {
  stage: CropStage;            // 成長段階
  growthTime: number;          // 成長時間（更新回数）
}

type CropStage = 'seed' | 'sprout' | 'mature';
```

### 3.5 Inventory
```typescript
interface Inventory {
  soybeans: number;            // 大豆の数
  seeds: number;               // 種の数
  money: number;               // 所持金
}
```

### 3.6 GameStats
```typescript
interface GameStats {
  totalHarvested: number;      // 総収穫数
  weedsRemoved: number;        // 雑草除去数
  seedsPlanted: number;        // 種植え数
}
```

### 3.7 GameCalendar
```typescript
interface GameCalendar {
  month: number;               // 月（1-12）
  monthName: string;           // 月名（日本語）
  updateCounter: number;       // 更新カウンター
}
```

## 4. ステート管理設計

### 4.1 Zustand Store構造
```typescript
interface FarmGameState {
  // ステート
  gameState: GameState | null;
  isInitialized: boolean;
  pressedKeys: Set<string>;
  isPaused: boolean;
  showStartModal: boolean;
  selectedArea: string;
  
  // アクション
  initializeGame: () => void;
  updateGame: () => void;
  handleKeyDown: (key: string) => void;
  handleKeyUp: (key: string) => void;
  handleCanvasClick: (tileX: number, tileY: number) => void;
  movePlayer: (direction: Direction) => void;
  plantSeed: (x: number, y: number) => void;
  harvestCrop: (x: number, y: number) => void;
  removeWeed: (x: number, y: number) => void;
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
```

### 4.2 ステート更新フロー

#### ゲームループ
```
updateGame() → 100msごと
  ├─ isPaused チェック
  ├─ キー入力処理 → movePlayer()
  ├─ 作物成長 → updateCropsAndWeeds() (5秒ごと)
  └─ カレンダー更新 → updateCalendar() (5秒ごと)
```

#### ユーザー操作
```
ユーザー入力
  ├─ キーボード → handleKeyDown/Up()
  └─ マウスクリック → handleCanvasClick()
      ├─ 土タイル → plantSeed()
      ├─ 成熟作物 → harvestCrop()
      └─ 雑草 → removeWeed()
```

## 5. レンダリング設計

### 5.1 Canvas描画システム

#### タイルベースレンダリング
- タイルサイズ: 32x32 ピクセル
- クォータービュー（斜め上から見た視点）
- レイヤー順序:
  1. 地面タイル（grass, soil, water, path）
  2. 作物・雑草
  3. 建物（下部）
  4. プレイヤー
  5. 建物（上部 - 屋根）

#### 深度ソート
```typescript
// 建物のY座標によるソート
// Y座標が大きいほど手前に描画
buildings.sort((a, b) => a.y - b.y)
```

### 5.2 カメラシステム
- プレイヤー中心のビュー
- 画面中央にプレイヤーを配置
- マップ端での自動調整

### 5.3 アニメーション
- カレンダーのパルスエフェクト（2秒周期）
- アクションフィードバックのフェードイン/アウト（2秒）
- 一時停止時のアニメーション停止

## 6. ゲームロジック設計

### 6.1 作物成長システム

#### 成長タイミング
```typescript
updateCropsAndWeeds() // 5秒ごと（50回の100ms更新）
  ├─ growthTime インクリメント
  ├─ seed → sprout: growthTime >= 2 (10秒)
  └─ sprout → mature: growthTime >= 5 (25秒)
```

#### 収穫ロジック
```typescript
harvestCrop(x, y)
  ├─ タイルの作物がmatureか確認
  ├─ 収穫量: Math.floor(Math.random() * 3) + 2 (2-4個)
  ├─ インベントリ更新
  │   ├─ soybeans += 収穫量
  │   └─ money += 収穫量 * 5
  ├─ 統計更新: totalHarvested += 収穫量
  └─ 作物削除: tile.crop = null
```

### 6.2 雑草システム

#### 発生ロジック
```typescript
updateCropsAndWeeds()
  └─ 各空き土タイルで
      ├─ 既に雑草がない
      ├─ 作物がない
      └─ Math.random() < 0.02 (2%の確率)
          → weed = true
```

#### 除去ロジック
```typescript
removeWeed(x, y)
  ├─ タイルに雑草があるか確認
  ├─ 雑草削除: tile.weed = false
  └─ 統計更新: weedsRemoved++
```

### 6.3 カレンダーシステム

#### 更新ロジック
```typescript
updateCalendar() // 5秒ごと
  ├─ updateCounter++
  ├─ updateCounter >= 50 (5秒)
  │   ├─ month++ (1-12で循環)
  │   ├─ monthName更新（日本語月名）
  │   └─ updateCounter = 0
  └─ isPausedの場合は更新スキップ
```

### 6.4 時間制御

#### 一時停止
```typescript
pauseGame()
  └─ isPaused = true
      ├─ updateCropsAndWeeds() スキップ
      ├─ updateCalendar() スキップ
      └─ UIにアニメーション停止表示
```

#### リセット
```typescript
resetGame()
  ├─ initializeGame()
  ├─ isPaused = false
  └─ マップクリア
      ├─ 全作物削除
      ├─ 全雑草削除
      └─ インベントリ・統計初期化
```

## 7. UI設計

### 7.1 カラーパレット

#### 主要色
```css
/* 背景 */
--panel-bg: rgba(20, 35, 20, 0.9)
--panel-border: #66BB6A

/* テキスト */
--text-primary: #C8E6C9
--text-secondary: #A5D6A7
--text-dim: #708070
--text-muted: #A0B0A0

/* アクセント */
--accent-green: #81C784
--accent-bright: #A5D6A7

/* ボタン */
--button-bg: #3d4a3d
--button-border: #66BB6A
--button-hover: #66BB6A
--button-text: #A5D6A7
```

#### スタートモーダル
```css
--modal-bg: #2d5a3d
--modal-border: #66BB6A
--modal-title: #A5D6A7
--modal-button: #3d4a3d
--modal-button-active: #66BB6A
```

### 7.2 フォント設計
```css
font-family: "M PLUS Rounded 1c", "Zen Kurenaido", sans-serif
```

#### フォントサイズ
- タイトル: 28px（スタート画面）, 18px（ゲーム内）
- 見出し: 20px
- 本文: 16px
- 補足: 14px
- 注記: 12px, 10px

### 7.3 レイアウト

#### 情報パネル（左上）
```
┌────────────────────┐
│ だいず2.0ファーム    │
├────────────────────┤
│ えりあ：xxx        │
│ だいず：0          │
│ たね　：10         │
│ おかね：¥100       │
├────────────────────┤
│ ┌──カレンダー──┐   │
│ │   N月         │   │
│ └──────────────┘   │
│ [▶][⏹][🚪]       │
└────────────────────┘
```

#### 統計パネル（右上）
```
┌────────────────────┐
│ のうじょうのきろく   │
├────────────────────┤
│ しゅうかくごうけい:0│
│ ざっそうをとった:0  │
│ たねをうえた:0      │
└────────────────────┘
```

#### 操作説明（左下）
```
┌────────────────────┐
│ そうさ:            │
├────────────────────┤
│ いどう：やじるし    │
│ はしゅ：つちクリック │
│ しゅうかく：作物    │
│ じょそう：雑草      │
└────────────────────┘
```

## 8. エリア設定

### 8.1 エリア定義
```typescript
const areas = [
  { id: 'fukushima-munokawa', name: 'ふくしま（むのかい）' },
  { id: 'fukushima-iwaki', name: 'ふくしま（いわき）' },
  { id: 'toyama-imizu', name: 'とやま（いみず）' },
  { id: 'ehime-uwajima', name: 'えひめ（うわじま）' }
]
```

### 8.2 エリア選択フロー
```
スタートモーダル表示
  └─ エリアボタンクリック
      ├─ selectedArea更新
      ├─ initializeGame()
      └─ モーダル非表示
```

### 8.3 マップデータ
現在：全エリアで同一マップ使用
将来：エリアごとに異なるマップデータを用意

## 9. パフォーマンス最適化

### 9.1 レンダリング最適化
- Canvas全体を毎フレーム再描画（シンプルな実装）
- ビューポート外のタイルはスキップ
- 建物の深度ソートは最小限に

### 9.2 ステート最適化
- subscribeWithSelectorミドルウェアで細かい購読
- 不要な再レンダリングを防止
- immutableな更新パターン

### 9.3 メモリ管理
- タイル配列の適切な初期化
- 使用していないリソースのクリーンアップ
- イベントリスナーの適切な解除

## 10. エラーハンドリング

### 10.1 入力検証
```typescript
// 範囲外のタイルクリックを無視
if (x < 0 || x >= map.width || y < 0 || y >= map.height) return;

// 無効な操作を無視
if (tile.type !== 'soil') return;
if (tile.crop !== null) return;
```

### 10.2 ステート整合性
- nullチェック: `if (!gameState) return;`
- 存在確認: `if (tile.crop && tile.crop.stage === 'mature')`
- イミュータブル更新で予期しない変更を防止

### 10.3 デバッグ支援
- コンソールログによる成長追跡
- キー入力のログ出力
- タイルクリックの座標ログ

## 11. テスト戦略

### 11.1 手動テスト項目
- [ ] プレイヤー移動が4方向で正常動作
- [ ] 種植えが土タイルでのみ可能
- [ ] 作物が正しい時間で成長
- [ ] 収穫で正しい量の大豆と金額を取得
- [ ] 雑草が発生し、除去可能
- [ ] カレンダーが5秒ごとに進行
- [ ] 一時停止で全ての更新が停止
- [ ] リセットでゲームが初期化
- [ ] エリア選択が正常動作
- [ ] 終了でスタート画面に戻る

### 11.2 パフォーマンステスト
- FPS監視（60fps維持）
- メモリリーク確認
- 長時間プレイでの安定性

## 12. デプロイメント

### 12.1 ビルドプロセス
```bash
# クライアントビルド
cd client && vite build

# サーバービルド
cd server && esbuild index.ts --bundle --platform=node --outfile=dist/index.js
```

### 12.2 環境変数
```
DATABASE_URL=postgresql://...
SESSION_SECRET=...
NODE_ENV=production
PORT=5000
```

### 12.3 Replit デプロイ
- Replit Publishing機能を使用
- ワークフロー: "Start Game" (npm run dev)
- 本番環境では最適化されたビルドを使用

## 13. 今後の拡張計画

### 13.1 Phase 2
- エリアごとの異なるマップ
- 複数種類の作物
- 天候システム
- 季節による成長変化

### 13.2 Phase 3
- データ永続化
- ユーザー認証
- セーブ/ロード機能
- リーダーボード

### 13.3 Phase 4
- マルチプレイヤー
- リアルタイム同期
- 協力プレイ
- トレード機能
