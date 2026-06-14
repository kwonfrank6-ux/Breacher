# NETRUNNER: Tactical Breach System
## UE5.5 Blueprint Implementation Guide (Beginner-Friendly)

> 📌 **This guide walks you through building the entire UI/UX system step-by-step in Unreal Engine 5.5 using only Blueprints.** No C++, no plugins. Follow in order.

---

# 📂 STEP 0: Project Setup & Folder Structure

## 0.1 — Create the UE5 Project
1. Open **Unreal Engine 5.5** from the Epic Games Launcher
2. Select **Games** → **First Person** template
3. Project Settings:
   - **Blueprint** (not C++)
   - **Target Platform**: Desktop
   - **Quality Preset**: Maximum
   - **Starter Content**: ✅ Enabled (we'll use some placeholder meshes)
4. Name it: `NetrunnerTBS` (or your preferred name)
5. Click **Create Project**

## 0.2 — Folder Structure
In the Content Browser, create these folders:

```
Content/
├── Netrunner/
│   ├── Blueprints/
│   │   ├── Core/              ← GameMode, PlayerController, Character
│   │   ├── Components/        ← Actor Components (Scanner, Hacking, etc.)
│   │   ├── Interfaces/        ← Blueprint Interfaces
│   │   ├── Hackables/         ← Turret, DataNode, Terminal
│   │   └── Enums/             ← Enumerations and Structs
│   ├── UI/
│   │   ├── Widgets/           ← All Widget Blueprints
│   │   ├── Fonts/             ← Custom fonts (.ttf files)
│   │   └── Materials/         ← UI materials (scan lines, glitch)
│   ├── FX/                    ← Niagara particle effects
│   ├── Materials/             ← World materials
│   ├── Textures/              ← Icons, UI textures
│   └── Maps/                  ← Level files
```

**Right-click in Content Browser → New Folder** for each one.

## 0.3 — Import Custom Fonts
1. Download these Google Fonts (TTF format):
   - **Orbitron**: https://fonts.google.com/specimen/Orbitron (Bold weight)
   - **Rajdhani**: https://fonts.google.com/specimen/Rajdhani (Regular + Bold)
   - **Share Tech Mono**: https://fonts.google.com/specimen/Share+Tech+Mono
2. Drag the `.ttf` files into `Content/Netrunner/UI/Fonts/` in UE5
3. UE5 will automatically create **Font Face** assets
4. For each font, right-click → **Create Font** asset to make a **Composite Font** you can use in widgets

---

# 🎮 STEP 1: Core Game Framework

## 1.1 — Create the Enumerations & Structs

### E_HackType (Enumeration)
1. Right-click in `Content/Netrunner/Blueprints/Enums/` → **Blueprint** → **Enumeration**
2. Name it: `E_HackType`
3. Add these entries:
   - `Disable` — Display Name: "Disable"
   - `Override` — Display Name: "Override"
   - `ExtractData` — Display Name: "Extract Data"
   - `Detonate` — Display Name: "Detonate"

### E_HackableType (Enumeration)
1. Create another enumeration: `E_HackableType`
2. Entries:
   - `Turret`
   - `DataNode`
   - `Terminal`
   - `Camera`

### E_ThreatLevel (Enumeration)
1. Create: `E_ThreatLevel`
2. Entries:
   - `None`
   - `Low`
   - `Medium`
   - `High`
   - `Critical`

### S_HackAction (Struct)
1. Right-click in Enums folder → **Blueprint** → **Structure**
2. Name it: `S_HackAction`
3. Add these variables:
   | Variable | Type | Description |
   |---|---|---|
   | `ActionName` | Text | "Disable", "Override", etc. |
   | `Description` | Text | Brief description of what it does |
   | `HackType` | E_HackType | The type of hack |
   | `RAMCost` | Integer | How much RAM it costs (1-5) |
   | `Duration` | Float | Seconds to execute (1.0-5.0) |
   | `Icon` | Texture2D | Icon for the action |
   | `bRequiresBreachProtocol` | Boolean | If true, opens the minigame |

### S_HackableData (Struct)
1. Create struct: `S_HackableData`
2. Variables:
   | Variable | Type |
   |---|---|
   | `ObjectName` | Text |
   | `HackableType` | E_HackableType |
   | `ThreatLevel` | E_ThreatLevel |
   | `AvailableHacks` | Array of S_HackAction |
   | `bIsHacked` | Boolean |
   | `bIsScanned` | Boolean |

---

## 1.2 — Create the Blueprint Interface

### BPI_Hackable
1. Right-click in `Interfaces/` → **Blueprint** → **Blueprint Interface**
2. Name it: `BPI_Hackable`
3. Open it and add these functions:

#### Function: `GetHackableData`
- **Inputs**: None
- **Outputs**: `HackableData` (S_HackableData)

#### Function: `ExecuteHack`
- **Inputs**: `HackType` (E_HackType)
- **Outputs**: `bSuccess` (Boolean)

#### Function: `OnScanned`
- **Inputs**: None
- **Outputs**: None

#### Function: `IsHacked`
- **Inputs**: None
- **Outputs**: `bHacked` (Boolean)

---

## 1.3 — Create BP_GameMode

1. Right-click in `Core/` → **Blueprint Class** → Parent: **Game Mode Base**
2. Name it: `BP_NetrunnerGameMode`
3. Open it → **Class Defaults**:
   - For now, leave defaults. We'll set the Player Controller and Pawn later.

## 1.4 — Create BP_PlayerController

1. Right-click in `Core/` → **Blueprint Class** → Parent: **Player Controller**
2. Name it: `BP_NetrunnerController`
3. Open the Event Graph:

```
Event BeginPlay
    → Create Widget (Class: WBP_MainHUD)
        → Return Value → Promote to Variable: "MainHUDRef"
    → Add to Viewport (MainHUDRef)
```

> 💡 We'll create WBP_MainHUD in the next section. You can leave this Blueprint open and come back to connect it later.

## 1.5 — Set Up the Game Mode

1. Open `BP_NetrunnerGameMode`
2. **Class Defaults**:
   - **Default Pawn Class**: Set to the First Person character (we'll create ours in 1.6)
   - **Player Controller Class**: `BP_NetrunnerController`
3. Go to **Edit** → **Project Settings** → **Maps & Modes**:
   - **Default GameMode**: `BP_NetrunnerGameMode`

## 1.6 — Create BP_PlayerCharacter

1. If you used the First Person template, you already have a character. **Duplicate** it and rename to `BP_NetrunnerCharacter`
2. Or create new: Right-click → **Blueprint Class** → Parent: **Character**
3. Add these components in the Components panel:
   - **Camera** (if not already there): Name it `FirstPersonCamera`
   - **Arms Mesh** (Skeletal Mesh Component): Optional, for first-person arms

4. In `BP_NetrunnerGameMode`, set **Default Pawn Class** to `BP_NetrunnerCharacter`

---

# 🖥️ STEP 2: Building the HUD Widgets

## 2.1 — WBP_MainHUD (Master Widget)

1. Right-click in `UI/Widgets/` → **Widget Blueprint**
2. Name it: `WBP_MainHUD`
3. Open the Designer:

### Canvas Panel Layout
The root is a **Canvas Panel**. Add these child widgets:

```
[Canvas Panel] (root - Full Screen)
├── [WBP_HealthBar]     ← anchored Top-Left
├── [WBP_RAMBar]        ← anchored Top-Right
├── [WBP_Crosshair]     ← anchored Center
├── [WBP_ObjectiveText] ← anchored Top-Center
├── [WBP_InteractionPrompt] ← anchored Bottom-Center
├── [WBP_ScannerOverlay]    ← anchored Fill (hidden by default)
├── [WBP_QuickhackMenu]     ← anchored Center-Right (hidden by default)
└── [WBP_BreachProtocol]    ← anchored Fill (hidden by default)
```

> ⚠️ Create each child widget first (steps below), then come back and add them as child widgets here using **+ Add** → search for the widget name.

For each child, check **"Is Variable"** in the Details panel so you can reference them in Blueprint code.

---

## 2.2 — WBP_HealthBar

1. Create Widget Blueprint: `WBP_HealthBar`
2. Designer layout:

```
[Horizontal Box]
├── [Image] "HealthIcon"
│     Size: 24x24
│     Tint: #00F0FF (Cyan)
│     
├── [Size Box] width=200
│   └── [Overlay]
│       ├── [Image] "HealthBarBG"
│       │     Color: #0A0E1A at 80% opacity
│       │     
│       └── [Progress Bar] "HealthBarFill"
│             Fill Color: #00F0FF (Cyan)
│             Percent: 1.0
│             Style → Background: transparent
│             
└── [Text Block] "HealthText"
      Text: "100"
      Font: Share Tech Mono, 16pt
      Color: #E8ECF4
```

3. **Event Graph** — Create these bindings:

### Create a Custom Event: `UpdateHealth`
- Input: `CurrentHealth` (Float), `MaxHealth` (Float)
```
Custom Event: UpdateHealth (CurrentHealth, MaxHealth)
    → Set Percent (HealthBarFill): CurrentHealth / MaxHealth
    → Set Text (HealthText): Round(CurrentHealth) → To Text
    
    // Color change when low health
    → Branch: (CurrentHealth / MaxHealth) < 0.3
        True → Set Fill Color (HealthBarFill): #FF3B3B (Red)
        False → Set Fill Color (HealthBarFill): #00F0FF (Cyan)
```

---

## 2.3 — WBP_RAMBar

This is a segmented bar like Cyberpunk's RAM display.

1. Create Widget Blueprint: `WBP_RAMBar`
2. Designer:

```
[Vertical Box]
├── [Text Block] "RAMLabel"
│     Text: "RAM"
│     Font: Orbitron Bold, 12pt
│     Color: #5B8A9A
│     
└── [Horizontal Box] "RAMSegments"
    ├── [Image] "Segment_0"   ← 16x8px, Color: #00F0FF
    ├── [Spacer] width=2
    ├── [Image] "Segment_1"   ← 16x8px, Color: #00F0FF
    ├── [Spacer] width=2
    ├── ... (repeat for 10 segments total)
    └── [Image] "Segment_9"   ← 16x8px, Color: #1A2030 (dimmed)
```

3. **Better approach — Use a Uniform Grid or create segments dynamically:**

### Event Graph:
```
Variables:
- MaxRAM (Integer) = 10
- CurrentRAM (Integer) = 10  
- SegmentWidgets (Array of Image)

Event Construct:
    → For Loop (0 to MaxRAM - 1)
        → Create Widget: Image
        → Set Brush Size: 16x8
        → Set Color: #00F0FF
        → Add Child to RAMSegments (Horizontal Box)
        → Add to SegmentWidgets array

Custom Event: UpdateRAM (NewRAM: Integer)
    → Set CurrentRAM = NewRAM
    → For Loop (0 to MaxRAM - 1)
        → Branch: Index < CurrentRAM
            True  → Set Color (SegmentWidgets[Index]): #00F0FF (lit)
            False → Set Color (SegmentWidgets[Index]): #1A2030 (dimmed)
```

---

## 2.4 — WBP_Crosshair

1. Create Widget Blueprint: `WBP_Crosshair`
2. Designer — use 4 small Image widgets positioned around center:

```
[Canvas Panel] Size: 64x64
├── [Image] "CrossTop"    ← 2x12px, Anchored center, Offset Y: -16
├── [Image] "CrossBottom" ← 2x12px, Anchored center, Offset Y: +8  
├── [Image] "CrossLeft"   ← 12x2px, Anchored center, Offset X: -16
├── [Image] "CrossRight"  ← 12x2px, Anchored center, Offset X: +8
└── [Image] "CrossDot"    ← 4x4px, Anchored center (small center dot)
```

All images: Color = `#00F0FF`, use a plain white texture.

3. **States via Custom Events:**

```
Custom Event: SetCrosshairState (State: Name)

Switch on Name:
    "Default"  → Set all colors to #00F0FF, reset positions
    "Scanning" → Set all colors to #00F0FF, play rotation animation
    "Hackable" → Set all colors to #FFB800 (amber), expand outward
    "Hostile"  → Set all colors to #FF3B3B (red), bracket shape
```

> 💡 **For the rotation in Scanning mode**: Create a **Widget Animation** in the Animations tab. Select the Canvas Panel → add Render Transform → Rotation keyframes (0° at 0s, 360° at 2s, set to loop).

---

## 2.5 — WBP_InteractionPrompt

1. Create Widget Blueprint: `WBP_InteractionPrompt`
2. Designer:

```
[Overlay]
├── [Border] "PromptBG"
│     Background: #0A0E1A at 60% opacity
│     Padding: 12, 6, 12, 6
│     Corner Radius: 4 (if using Rounded Box brush)
│
└── [Horizontal Box]
    ├── [Text Block] "KeyText"
    │     Text: "[TAB]"
    │     Font: Share Tech Mono Bold, 16pt
    │     Color: #00F0FF
    │
    ├── [Spacer] width=8
    │
    └── [Text Block] "ActionText"
          Text: "SCAN ENVIRONMENT"
          Font: Rajdhani Regular, 16pt
          Color: #E8ECF4
```

3. **Event Graph:**
```
Custom Event: ShowPrompt (Key: Text, Action: Text)
    → Set Text (KeyText): Key
    → Set Text (ActionText): Action
    → Set Visibility: Visible
    → Play Animation: FadeInAnim (create a 0.2s opacity 0→1 animation)

Custom Event: HidePrompt
    → Play Animation: FadeOutAnim (0.15s opacity 1→0)
    → On Animation Finished → Set Visibility: Collapsed
```

---

# 🔍 STEP 3: Scanner System

## 3.1 — AC_ScannerComponent (Actor Component)

1. Right-click in `Components/` → **Blueprint Class** → Parent: **Actor Component**
2. Name it: `AC_ScannerComponent`
3. Add to `BP_NetrunnerCharacter` as a component

### Variables:
| Variable | Type | Default |
|---|---|---|
| `bIsScanning` | Boolean | false |
| `ScanRange` | Float | 2000.0 |
| `CurrentTarget` | Actor (Object Ref) | None |
| `ScannedObjects` | Array of Actor | Empty |
| `ScanTraceChannel` | (use Visibility) | — |

### Event Graph:

```
// INPUT: Bind to Tab key in Character Blueprint
// Character calls → Scanner.StartScanning() / StopScanning()

Custom Event: StartScanning
    → Set bIsScanning = true
    → [Call to MainHUD] → Show Scanner Overlay
    → Set Timer by Function Name: "PerformScanTrace", 0.1s, Looping=true

Custom Event: StopScanning
    → Set bIsScanning = false
    → [Call to MainHUD] → Hide Scanner Overlay
    → Clear Timer: "PerformScanTrace"
    → Set CurrentTarget = None

Function: PerformScanTrace
    → Get Owner → Get Component: Camera
    → Get World Location + Forward Vector
    → Line Trace by Channel:
        Start: Camera Location
        End: Camera Location + (Forward × ScanRange)
        Channel: Visibility
    → Branch: Hit?
        True → Does Hit Actor Implement Interface: BPI_Hackable?
            True → Set CurrentTarget = Hit Actor
                 → Call Interface: OnScanned (Hit Actor)
                 → [Update HUD: show data card]
            False → Set CurrentTarget = None
                  → [Update HUD: hide data card]
        False → Set CurrentTarget = None
```

## 3.2 — WBP_ScannerOverlay

1. Create Widget Blueprint: `WBP_ScannerOverlay`
2. Designer:

```
[Canvas Panel] (Full Screen)
├── [Image] "VignetteOverlay"
│     Anchored: Fill entire screen
│     Material: M_ScanVignette (create a material with radial gradient)
│     Color: #00F0FF at 15% opacity
│
├── [Image] "ScanLines"
│     Anchored: Fill entire screen  
│     Material: M_ScanLines (see below for material setup)
│     Color: White at 8% opacity
│
├── [WBP_ObjectDataCard] "DataCard"
│     Anchored: Center
│     Visibility: Collapsed (shown when target found)
│
└── [Vertical Box] anchored Bottom-Center
    └── [Progress Bar] "ScanProgress"
          Size: 300x4
          Fill Color: #00F0FF
          Background: #0A0E1A
```

### M_ScanLines Material (Simple Version):
1. Create **Material** in `UI/Materials/`: `M_ScanLines`
2. Set **Material Domain**: **User Interface**
3. Set **Blend Mode**: **Translucent**
4. Node setup:
```
TextureCoordinate (V Tiling = 100)
    → Panner (Speed Y = 0.1)
        → Frac
            → Step (0.5)  ← creates horizontal stripes
                → Multiply (B = 0.08)  ← low opacity
                    → Final Color + Opacity
```

## 3.3 — WBP_ObjectDataCard

1. Create Widget Blueprint: `WBP_ObjectDataCard`
2. Designer:

```
[Border] "CardBG"
    Background: #0A0E1A at 85% opacity
    Padding: 16
    Size: 280 x auto
    
    └── [Vertical Box]
        ├── [Horizontal Box] ← Header row
        │   ├── [Image] "TypeIcon" 20x20, Color varies
        │   ├── [Spacer] width=8
        │   └── [Text Block] "ObjectName"
        │         Text: "TURRET-07"
        │         Font: Orbitron Bold, 18pt
        │         Color: #E8ECF4
        │
        ├── [Image] "Divider" ← 1px height, full width, Color: #5B8A9A at 40%
        │
        ├── [Horizontal Box] ← Status row
        │   ├── [Text Block] "StatusLabel" → "STATUS:"
        │   │     Font: Share Tech Mono, 12pt, Color: #5B8A9A
        │   └── [Text Block] "StatusValue" → "ARMED"
        │         Font: Share Tech Mono, 14pt, Color: #FF3B3B
        │
        ├── [Horizontal Box] ← Threat row
        │   ├── [Text Block] "ThreatLabel" → "THREAT:"
        │   │     Font: Share Tech Mono, 12pt, Color: #5B8A9A
        │   └── [Text Block] "ThreatValue" → "HIGH"
        │         Font: Share Tech Mono, 14pt, Color: #FF3B3B
        │
        ├── [Spacer] height=8
        │
        └── [Text Block] "PromptText"
              Text: "[F] QUICKHACK"
              Font: Rajdhani Bold, 14pt
              Color: #00F0FF
```

3. **Event Graph:**
```
Custom Event: PopulateCard (Data: S_HackableData)
    → Set Text (ObjectName): Data.ObjectName
    → Switch on E_ThreatLevel (Data.ThreatLevel):
        Low    → Set Text (ThreatValue): "LOW", Color: #39FF85
        Medium → Set Text (ThreatValue): "MEDIUM", Color: #FFB800
        High   → Set Text (ThreatValue): "HIGH", Color: #FF3B3B
    → Branch: Data.bIsHacked
        True  → Set Text (StatusValue): "DISABLED", Color: #39FF85
        False → Set Text (StatusValue): "ARMED", Color: #FF3B3B
    → Play Animation: GlitchInAnim
```

---

## 3.4 — WBP_QuickhackMenu

1. Create Widget Blueprint: `WBP_QuickhackMenu`
2. Designer:

```
[Border] "MenuBG" ← right side of screen
    Background: #0A0E1A at 85% opacity  
    Padding: 16
    Size: 320 x auto
    
    └── [Vertical Box]
        ├── [Text Block] "TargetName"
        │     Text: "TURRET-07"
        │     Font: Orbitron Bold, 16pt
        │     Color: #E8ECF4
        │
        ├── [Image] "Divider" height=1, Color: #00F0FF at 40%
        ├── [Spacer] height=8
        │
        ├── [Vertical Box] "ActionList"
        │   ├── [WBP_HackActionRow] ← one per available action
        │   ├── [WBP_HackActionRow]
        │   ├── [WBP_HackActionRow]
        │   └── [WBP_HackActionRow]
        │
        ├── [Spacer] height=12
        │
        └── [Text Block] "NavigationHint"
              Text: "[↑↓] SELECT   [ENTER] EXECUTE   [ESC] CANCEL"
              Font: Share Tech Mono, 10pt
              Color: #5B8A9A
```

### WBP_HackActionRow (Sub-widget)
```
[Border] "RowBG"
    Background: transparent (or #00F0FF at 10% when selected)
    Padding: 8, 4
    
    └── [Horizontal Box]
        ├── [Image] "ActionIcon" 20x20
        ├── [Spacer] width=8
        ├── [Text Block] "ActionName" 
        │     Text: "DISABLE"
        │     Font: Rajdhani Bold, 16pt
        │     Color: #E8ECF4
        ├── [Spacer] Fill
        └── [Text Block] "RAMCost"
              Text: "2 RAM"
              Font: Share Tech Mono, 14pt
              Color: #00F0FF
```

3. **Event Graph — Navigation Logic:**
```
Variables:
- SelectedIndex (Integer) = 0
- HackActions (Array of S_HackAction)
- ActionRowWidgets (Array of WBP_HackActionRow)
- TargetActor (Actor Object Ref)

Custom Event: OpenMenu (Target: Actor, Actions: Array of S_HackAction)
    → Set TargetActor = Target
    → Set HackActions = Actions
    → Clear ActionList children
    → For Each in Actions:
        → Create Widget: WBP_HackActionRow
        → Set ActionName, RAMCost, Icon from action data
        → Branch: RAMCost > CurrentRAM
            True → Set row opacity to 0.3 (grayed out)
        → Add to ActionList
        → Add to ActionRowWidgets
    → Set SelectedIndex = 0
    → HighlightRow(0)
    → Set Visibility: Visible
    → Set Input Mode: Game and UI

// Keyboard Navigation (bind in PlayerController)
Custom Event: NavigateUp
    → SelectedIndex = Clamp(SelectedIndex - 1, 0, Max)
    → HighlightRow(SelectedIndex)

Custom Event: NavigateDown
    → SelectedIndex = Clamp(SelectedIndex + 1, 0, Max)
    → HighlightRow(SelectedIndex)

Custom Event: ConfirmSelection
    → Get HackActions[SelectedIndex]
    → Branch: RAMCost <= CurrentRAM
        True → Call Interface: ExecuteHack on TargetActor
             → Deduct RAM
             → Close Menu
        False → Play Error Sound / Flash red

Function: HighlightRow (Index)
    → For Each ActionRowWidget:
        → Set RowBG Color: Transparent
    → Set ActionRowWidgets[Index] RowBG Color: #00F0FF at 15%
```

---

# 🔒 STEP 4: Hackable Objects

## 4.1 — BP_Turret

1. Right-click in `Hackables/` → **Blueprint Class** → Parent: **Actor**
2. Name: `BP_Turret`
3. **Implement Interface**: In Class Settings → Add Interface → `BPI_Hackable`

### Components:
```
[Default Scene Root]
├── [Static Mesh] "TurretBase"
│     Mesh: Use a cylinder/cube placeholder or import turret model
│
├── [Static Mesh] "TurretHead"
│     Attach to base, this part rotates
│
├── [Spot Light] "TurretLight"
│     Color: #FF3B3B (red when armed)
│     Intensity: 5000
│
├── [Widget Component] "StatusWidget"
│     Widget Class: WBP_TurretStatus (small floating label)
│     Draw Size: 200x50
│     Space: Screen
│
└── [Box Collision] "DetectionZone"
      Box Extent: 500x500x300
```

### Variables:
| Variable | Type | Default |
|---|---|---|
| `bIsArmed` | Boolean | true |
| `bIsHacked` | Boolean | false |
| `bIsOverridden` | Boolean | false |
| `RotationSpeed` | Float | 45.0 |
| `TurretName` | Text | "TURRET-07" |
| `ThreatLevel` | E_ThreatLevel | High |
| `AvailableHacks` | Array of S_HackAction | (set in editor) |

### Interface Implementation:
```
Function: GetHackableData (Interface)
    → Make S_HackableData:
        ObjectName: TurretName
        HackableType: Turret
        ThreatLevel: ThreatLevel
        AvailableHacks: AvailableHacks
        bIsHacked: bIsHacked
        bIsScanned: true
    → Return

Function: ExecuteHack (Interface) Input: HackType
    → Switch on E_HackType:
        Disable:
            → Set bIsArmed = false
            → Set bIsHacked = true
            → Set TurretLight Color: #39FF85 (green)
            → Stop rotation
            → Play "power down" sound
            
        Override:
            → Set bIsOverridden = true
            → Set TurretLight Color: #00F0FF (cyan)
            → Now targets enemies instead of player
            
        ExtractData:
            → Trigger data download event
            → Update objective tracker
            
        Detonate:
            → Spawn explosion VFX
            → Destroy Actor (with delay for effect)
    → Return bSuccess = true
```

### Tick — Simple Rotation:
```
Event Tick (DeltaTime):
    → Branch: bIsArmed AND NOT bIsHacked
        True → Add Local Rotation to TurretHead:
                Yaw: RotationSpeed × DeltaTime
```

## 4.2 — BP_DataNode

1. Create Blueprint: `BP_DataNode` → Parent: Actor → Implement BPI_Hackable
2. Similar to turret but:
   - Static glowing terminal mesh
   - Only has "Extract Data" hack action
   - Shows download progress bar when being hacked
   - Emissive color: #FFB800 (amber) → #39FF85 (green) when extracted

---

# 🧩 STEP 5: Breach Protocol Minigame

## 5.1 — WBP_BreachProtocol

This is the most complex widget. Here's the complete structure:

### Variables:
| Variable | Type | Default |
|---|---|---|
| `MatrixSize` | Integer | 3 |
| `MatrixValues` | Array of Text | Generated |
| `BufferSize` | Integer | 4 |
| `BufferContent` | Array of Text | Empty |
| `Sequences` | Array of Array of Text | Generated |
| `bSelectingRow` | Boolean | true |
| `ActiveRowOrCol` | Integer | 0 |
| `TimeRemaining` | Float | 20.0 |
| `bIsActive` | Boolean | false |

### Designer Layout:
```
[Canvas Panel] "BreachRoot" ← Full screen, dark overlay BG

├── [Image] "DarkOverlay" 
│     Fill screen, Color: #000000 at 70%
│
├── [Border] "MatrixPanel" ← Left side
│   │ Background: #0A0E1A at 90%
│   │ Position: 20%, 20% from top-left
│   │ Size: 35% width
│   │
│   └── [Vertical Box]
│       ├── [Text Block] "MatrixTitle" → "CODE MATRIX"
│       │     Font: Orbitron Bold, 14pt, Color: #00F0FF
│       ├── [Spacer] height=8
│       └── [Uniform Grid Panel] "MatrixGrid"
│             Columns: 3 (matches MatrixSize)
│             ← Will be filled with WBP_MatrixCell widgets
│
├── [Border] "SequencesPanel" ← Right side
│   │ Position: 60%, 20%
│   │ Size: 30% width
│   │
│   └── [Vertical Box]
│       ├── [Text Block] → "SEQUENCES"
│       │     Font: Orbitron Bold, 14pt, Color: #FFB800
│       ├── [Spacer] height=8
│       └── [Vertical Box] "SequenceList"
│             ← Filled with WBP_SequenceRow widgets
│
├── [Border] "BufferPanel" ← Bottom center
│   │ Position: Center bottom
│   │
│   └── [Vertical Box]
│       ├── [Text Block] → "BUFFER"
│       │     Font: Orbitron Bold, 12pt, Color: #5B8A9A
│       └── [Horizontal Box] "BufferSlots"
│             ← Filled with WBP_BufferSlot widgets
│
└── [WBP_CircularTimer] "Timer" ← Top right
      Position: top-right corner
```

### WBP_MatrixCell (Sub-widget):
```
[Button] "CellButton"
    Normal: transparent
    Hovered: #00F0FF at 15%
    Pressed: #00F0FF at 30%
    
    └── [Text Block] "CellValue"
          Text: "1C"
          Font: Share Tech Mono Bold, 24pt
          Color: #E8ECF4
```

States:
- **Available**: Normal text color, hoverable
- **In Active Row/Col**: Brighter color, interactive
- **Selected**: Flash bright #00F0FF then dim to #5B8A9A
- **Unavailable**: Dimmed, not interactive

### Game Logic (Event Graph):

```
Custom Event: StartBreachProtocol
    → Set bIsActive = true
    → Call GenerateMatrix()
    → Call GenerateSequences()
    → Call BuildUI()
    → Play "boot up" animation
    → Set Input Mode: UI Only
    → Set Timer: "UpdateTimer", 0.1s, Looping

Function: GenerateMatrix
    → HexValues = ["1C", "55", "BD", "7A", "E9", "FF"]
    → For Loop (0 to MatrixSize² - 1):
        → Random Integer in Range (0, HexValues.Length - 1)
        → Add HexValues[Result] to MatrixValues

Function: GenerateSequences
    → Create 2-3 sequences of length 2-3
    → Ensure at least one sequence is solvable by checking
      if the codes exist in valid row/column paths
    → (Simplified: just pick codes that exist in the matrix)

Function: OnCellClicked (Row: Int, Col: Int)
    → Branch: Is this cell in the active row/column?
        False → Return (can't select)
        True →
            → Get value at [Row][Col]
            → Add to BufferContent
            → Update Buffer UI
            → Toggle bSelectingRow
            → Set new ActiveRowOrCol
            → Check sequences for completion
            → Branch: Buffer full?
                True → EndBreachProtocol()

Function: CheckSequences
    → For each Sequence:
        → Check if BufferContent contains the sequence in order
        → If matched → Mark sequence as complete (green)

Custom Event: EndBreachProtocol
    → Branch: Any sequence completed?
        True → Play SUCCESS animation
             → "ACCESS GRANTED" text
             → Dispatch OnBreachSuccess event
        False → Play FAILURE animation
              → "CONNECTION LOST" text
              → Dispatch OnBreachFailed event
    → Delay 1.5s
    → Set Visibility: Collapsed
    → Set Input Mode: Game Only
```

---

# ⌨️ STEP 6: Input Binding

## In BP_NetrunnerCharacter — Input Setup:

### Enhanced Input (UE5.5 standard):

1. Create **Input Action** assets in `Content/Netrunner/Input/`:
   - `IA_Scan` (Hold — Tab key)
   - `IA_Interact` (Press — F key)
   - `IA_QuickhackUp` (Press — W or Up Arrow, only when menu open)
   - `IA_QuickhackDown` (Press — S or Down Arrow)
   - `IA_Confirm` (Press — Enter or LMB)
   - `IA_Cancel` (Press — Escape or RMB)

2. Create **Input Mapping Context**: `IMC_Netrunner`
   - Map each action to its key

3. In `BP_NetrunnerCharacter` → BeginPlay:
```
Get Player Controller
    → Get Enhanced Input Subsystem
        → Add Mapping Context: IMC_Netrunner, Priority 0
```

4. Bind actions:
```
IA_Scan (Started) → ScannerComponent → StartScanning
IA_Scan (Completed) → ScannerComponent → StopScanning

IA_Interact (Started) → Branch: Has Scanner Target?
    True → Open Quickhack Menu for target
    False → Check for general interaction

IA_Confirm → Branch: Is Quickhack Menu open?
    True → QuickhackMenu → ConfirmSelection
    Branch: Is Breach Protocol open?
    True → (handled by Breach Protocol widget)
```

---

# 🎨 STEP 7: Visual Polish

## 7.1 — Post Process Volume for Scanner Mode

1. Place a **Post Process Volume** in your level (infinite extent)
2. Create a **Post Process Material**: `M_ScannerPostProcess`
   - Add a slight color tint toward cyan
   - Vignette effect with cyan tint at edges
   - Optional: Custom depth-based outline for hackable objects

3. In `AC_ScannerComponent`:
```
StartScanning:
    → Get Post Process Volume reference
    → Set Blend Weight of scanner material to 1.0

StopScanning:
    → Set Blend Weight to 0.0
```

## 7.2 — Custom Depth Outline (Object Highlighting)

1. On hackable objects (turrets, data nodes):
   - Enable **Render CustomDepth Pass** on their meshes
   - Set **CustomDepth Stencil Value**: 1

2. In your Post Process Material:
   - Use **SceneTexture: CustomDepth** to detect highlighted objects
   - Draw an outline around them using edge detection

> 💡 **Simpler alternative for beginners**: Skip the post-process outline and instead use a **Decal** or **Fresnel material** on hackable objects that glows when the player is scanning.

## 7.3 — Sound Design Notes

| Event | Sound Suggestion |
|---|---|
| Scanner Activate | Soft electronic hum / power-up beep |
| Object Scanned | Quick data chirp / digital ping |
| Quickhack Menu Open | UI whoosh / menu slide sound |
| Navigate Menu | Soft click / tick |
| Hack Executing | Electronic processing / loading sound |
| Hack Success | Satisfying digital chime / access granted |
| Hack Fail | Error buzzer / static burst |
| Breach Protocol Open | Heavy digital boot sequence |
| Matrix Cell Select | Crisp click / code beep |
| Timer Warning | Escalating beep pattern |

> 💡 Free sound resources: **Freesound.org**, **Mixkit.co**, **Pixabay Audio**

---

# 📋 STEP 8: Testing Checklist

Before submitting your thesis, verify each feature:

- [ ] HUD displays correctly at 1920×1080 resolution
- [ ] Health bar updates when player takes damage
- [ ] RAM bar segments light up and dim correctly
- [ ] Crosshair changes states (default → scanning → hackable → hostile)
- [ ] Scanner overlay appears/disappears with Tab hold
- [ ] Scan line trace detects hackable objects
- [ ] Data card appears with correct information for each object
- [ ] Quickhack menu opens on F key when targeting hackable
- [ ] Menu navigation works with keyboard (up/down/enter/escape)
- [ ] Insufficient RAM actions are grayed out
- [ ] Executing a hack depletes RAM correctly
- [ ] Turret changes state after being hacked (visual + behavior)
- [ ] Breach Protocol minigame is playable
- [ ] Matrix alternates between row and column selection
- [ ] Buffer fills correctly
- [ ] Timer counts down and triggers failure
- [ ] Completing a sequence shows success state
- [ ] All UI animations play smoothly
- [ ] No crashes or visual glitches

---

# 🎓 Tips for Your Thesis

1. **Document EVERYTHING** — Screenshot your Blueprint graphs, widget layouts, and test results
2. **Show iteration** — Save versions of your UI as you improve it. Before/after comparisons are powerful
3. **User test** — Have 3-5 people play your game and record their feedback
4. **Explain design decisions** — Why cyan? Why segmented RAM bar? Connect choices to UX principles
5. **Record gameplay video** — Capture a full walkthrough showing all UI states in action
6. **Create a case study** — Structure it as: Problem → Research → Design → Build → Test → Reflect

> 💡 **Need help with any specific step?** Just ask me and I'll give you more detailed Blueprint node-by-node instructions with screenshots!
