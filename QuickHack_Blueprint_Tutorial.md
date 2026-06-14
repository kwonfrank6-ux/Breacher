# QuickHack System — Complete Blueprint Tutorial
## From Empty Project to Working Cyberpunk Hacking (UE 5.5)

> 🎯 **Goal**: Build a working Cyberpunk 2077-style QuickHack system with 3 hacks (Hack, Overheat, Shock) using ONLY Blueprints. Zero C++. Zero plugins.

> ⚠️ **How to read this guide**: Every instruction maps to something you click/do in the UE5 Editor. When I say "Node: ___", that's what you search for when you right-click in the Blueprint graph.

---

# PHASE 1: PROJECT SETUP (15 minutes)

## Step 1.1 — Create the Project
1. Open **Unreal Engine 5.5** from Epic Games Launcher
2. Click **Games** → select **First Person** template
3. Settings:
   - Project Type: **Blueprint**
   - Target Platform: **Desktop**
   - Quality: **Maximum**
   - Starter Content: **✅ Checked**
4. Project Name: `NetrunnerTBS`
5. Click **Create Project**
6. Wait for the editor to open — you'll see the default First Person map

## Step 1.2 — Create Folder Structure
1. In the **Content Browser** (bottom panel), right-click in empty space
2. Create these folders (Right-click → **New Folder**):
```
Content/
└── Netrunner/
    ├── Blueprints/
    ├── UI/
    ├── Enums/
    └── VFX/
```

## Step 1.3 — Test the Template
1. Press the **Play** button (green triangle at the top) or press **Alt+P**
2. You should be able to walk around in first person and shoot
3. Press **Escape** to stop playing
4. ✅ If this works, your project is set up correctly

---

# PHASE 2: ENUMS & STRUCTS (10 minutes)

## Step 2.1 — Create E_HackType (Enumeration)
1. Go to `Content/Netrunner/Enums/` in Content Browser
2. Right-click → **Blueprint** → **Enumeration**
3. Name it: `E_HackType`
4. Double-click to open it
5. Click **Add Enumerator** 3 times and name them:
   - `Hack` (Display Name: "Hack")
   - `Overheat` (Display Name: "Overheat")  
   - `Shock` (Display Name: "Shock")
6. Click **Save** (Ctrl+S)

## Step 2.2 — Create S_HackOption (Structure)
1. In `Content/Netrunner/Enums/`, right-click → **Blueprint** → **Structure**
2. Name it: `S_HackOption`
3. Double-click to open it
4. Click **Add Variable** for each row:

| Variable Name | Type | Description |
|---|---|---|
| `HackName` | **Text** | Display name ("Hack", "Overheat", "Shock") |
| `HackType` | **E_HackType** | Which hack this is |
| `RAMCost` | **Integer** | How much RAM it costs |
| `Duration` | **Float** | How long the effect lasts (seconds) |
| `Description` | **Text** | Short description for the UI |

5. Click **Save**

---

# PHASE 3: BLUEPRINT INTERFACE (10 minutes)

This is how your character "talks to" hackable objects. Any object that implements this interface can be hacked.

## Step 3.1 — Create BPI_Hackable
1. Go to `Content/Netrunner/Blueprints/`
2. Right-click → **Blueprint** → **Blueprint Interface**
3. Name it: `BPI_Hackable`
4. Double-click to open it

## Step 3.2 — Add Interface Functions
You'll see one default function. Rename and add others:

### Function 1: `GetObjectName`
1. Click the existing function, rename it to `GetObjectName`
2. In the **Details** panel on the right:
   - Under **Outputs**: Click **+** → Add a **Text** output → name it `ObjectName`
3. That's it — no logic needed (interfaces just define the "shape")

### Function 2: `GetHackOptions`
1. In the **My Blueprint** panel (left side), click **+ Add Function**
2. Name it: `GetHackOptions`
3. Outputs: Click **+** → Add output of type **Array of S_HackOption** → name it `HackOptions`

### Function 3: `ExecuteHack`
1. Add another function: `ExecuteHack`
2. Inputs: Click **+** → Add input of type **E_HackType** → name it `HackType`
3. Outputs: Click **+** → Add output of type **Boolean** → name it `Success`

### Function 4: `IsHacked`
1. Add function: `IsHacked`
2. Outputs: **Boolean** → name it `bIsHacked`

5. **Save** the interface (Ctrl+S)

---

# PHASE 4: HACKABLE TURRET (30 minutes)

## Step 4.1 — Create BP_Turret
1. Go to `Content/Netrunner/Blueprints/`
2. Right-click → **Blueprint Class** → Parent Class: **Actor**
3. Name it: `BP_Turret`
4. Double-click to open it

## Step 4.2 — Add the Interface
1. In the toolbar, click **Class Settings** (top bar)
2. In the **Details** panel on the right, find **Interfaces** section
3. Click **Add** → search for `BPI_Hackable` → select it
4. You'll see the interface functions appear in the left panel under "Interfaces"

## Step 4.3 — Add Components
In the **Components** panel (top-left), click **+ Add**:

1. **Static Mesh** → name it `TurretBase`
   - In Details panel → Static Mesh → select **Cube** (from starter content)
   - Scale: (0.5, 0.5, 0.3)
   
2. **Static Mesh** → name it `TurretHead` 
   - Drag it ON TOP of `TurretBase` in the hierarchy (to make it a child)
   - Static Mesh → select **Cylinder**
   - Scale: (0.2, 0.2, 0.5)
   - Location Z: 40 (so it sits on top)

3. **Point Light** → name it `StatusLight`
   - Drag it onto `TurretHead` (child of head)
   - Light Color: **Red** (this will change when hacked)
   - Intensity: **5000**
   - Attenuation Radius: **200**
   - Location Z: 60

## Step 4.4 — Add Variables
In the **My Blueprint** panel on the left, click **+ Variable** for each:

| Variable | Type | Default Value | Make "Instance Editable" ✅ |
|---|---|---|---|
| `TurretName` | Text | "TURRET-07" | ✅ Yes |
| `bIsDisabled` | Boolean | false | No |
| `bIsStunned` | Boolean | false | No |
| `bIsOverheating` | Boolean | false | No |
| `OverheatTicksRemaining` | Integer | 0 | No |
| `HackOptions` | Array of S_HackOption | (set in Step 4.5) | No |
| `OriginalMaterial` | Material Interface | None | No |
| `DynamicMat` | Material Instance Dynamic | None | No |

> 💡 **"Instance Editable"**: Click the variable, then in Details panel check "Instance Editable". This lets you change the value per turret placed in the level (so each turret can have a different name).

## Step 4.5 — Set Default Hack Options
1. Click the `HackOptions` variable
2. In the **Details** panel, find **Default Value**
3. Click **+** three times to add 3 entries:

**Entry 0:**
- HackName: "HACK"
- HackType: Hack
- RAMCost: 2
- Duration: 0
- Description: "Disable this device permanently"

**Entry 1:**
- HackName: "OVERHEAT"
- HackType: Overheat
- RAMCost: 3
- Duration: 5.0
- Description: "Cause critical thermal damage"

**Entry 2:**
- HackName: "SHOCK"
- HackType: Shock
- RAMCost: 2
- Duration: 3.0
- Description: "Electrocute and stun target"

## Step 4.6 — Implement Interface: GetObjectName
1. In the **My Blueprint** panel, under **Interfaces**, double-click `GetObjectName`
2. This opens a graph. You'll see a purple node "Get Object Name"
3. Build this graph:

```
[GetObjectName] → Return Node
                    └── ObjectName ← drag from your variable "TurretName" (Get)
```

**Step by step**:
1. You see the **Return Node** already there
2. Drag the `TurretName` variable from the left panel into the graph → select **Get**
3. Connect the `TurretName` output pin → `ObjectName` input pin on the Return Node
4. Done!

## Step 4.7 — Implement Interface: GetHackOptions
1. Double-click `GetHackOptions` in Interfaces
2. Same pattern:

```
[GetHackOptions] → Return Node
                    └── HackOptions ← Get "HackOptions" variable
```

## Step 4.8 — Implement Interface: IsHacked
```
[IsHacked] → Return Node
              └── bIsHacked ← Get "bIsDisabled" variable
```

## Step 4.9 — Implement Interface: ExecuteHack ⭐ (The Important One)
1. Double-click `ExecuteHack` in Interfaces
2. Build this graph:

```
[ExecuteHack (HackType input)]
    │
    ▼
[Switch on E_HackType] ← connect "HackType" input pin to this
    │
    ├── Hack ──────→ [SET bIsDisabled = true]
    │                    │
    │                    ▼
    │                [Set Light Color] (StatusLight → Set Light Color → Green: R=0.2, G=1.0, B=0.5)
    │                    │
    │                    ▼
    │                [Print String] "DEVICE HACKED" (for debug)
    │                    │
    │                    ▼
    │                → Return Node (Success = true)
    │
    ├── Overheat ──→ [SET bIsOverheating = true]
    │                    │
    │                    ▼
    │                [SET OverheatTicksRemaining = 10]
    │                    │
    │                    ▼
    │                [Set Timer by Function Name]
    │                    Function Name: "OverheatTick"
    │                    Time: 0.5
    │                    Looping: ✅ true
    │                    │
    │                    ▼
    │                [Set Light Color → Orange: R=1.0, G=0.5, B=0.0]
    │                    │
    │                    ▼
    │                → Return Node (Success = true)
    │
    └── Shock ─────→ [SET bIsStunned = true]
                         │
                         ▼
                     [Set Light Color → Blue: R=0.2, G=0.5, B=1.0]
                         │
                         ▼
                     [Print String] "TARGET SHOCKED"
                         │
                         ▼
                     [Delay] 3.0 seconds
                         │
                         ▼
                     [SET bIsStunned = false]
                         │
                         ▼
                     [Set Light Color → Red: R=1.0, G=0.1, B=0.1]
                         │
                         ▼
                     → Return Node (Success = true)
```

**How to build this step by step**:

1. Right-click in the graph → search **"Switch on E_HackType"** → add it
2. Connect the `HackType` input pin from the purple ExecuteHack node → to the Switch node's Selection pin
3. From the **Hack** pin of the Switch:
   - Drag off → search **"Set bIsDisabled"** → check the checkbox (sets to true)
   - From the Set node → drag off → search **"Set Light Color"**
   - You need to first drag `StatusLight` from Variables into the graph (Get)
   - Connect StatusLight → Target pin of Set Light Color
   - Set New Light Color to Green (click the color bar → set R=0.2, G=1.0, B=0.5)
4. From the **Overheat** pin:
   - Set bIsOverheating = true
   - Set OverheatTicksRemaining = 10
   - **Set Timer by Function Name**: 
     - Function Name = "OverheatTick" (type this exactly)
     - Time = 0.5
     - Looping = checked ✅
   - Set Light Color to Orange
5. From the **Shock** pin:
   - Set bIsStunned = true
   - Set Light Color to Blue
   - Node: **Delay** → Duration = 3.0
   - Set bIsStunned = false  
   - Set Light Color back to Red

## Step 4.10 — Create the OverheatTick Function
1. In **My Blueprint** panel → click **+ Function** → name it `OverheatTick`
2. Build this graph:

```
[OverheatTick Entry]
    │
    ▼
[SET OverheatTicksRemaining] = OverheatTicksRemaining - 1
    │
    ▼
[Print String] → "Overheating... ticks left: " + OverheatTicksRemaining (for debug)
    │
    ▼
[Branch] → Condition: OverheatTicksRemaining <= 0
    │
    ├── True ──→ [Clear Timer by Function Name] → "OverheatTick"
    │                │
    │                ▼
    │            [SET bIsDisabled = true]
    │                │
    │                ▼
    │            [SET bIsOverheating = false]
    │                │
    │                ▼
    │            [Set Light Color → Dark Red: R=0.3, G=0, B=0] (burnt out look)
    │                │
    │                ▼
    │            [Print String] "TARGET DESTROYED BY OVERHEAT"
    │
    └── False ─→ (do nothing, just return — the timer will call again in 0.5s)
```

## Step 4.11 — Simple Turret Rotation (Optional but cool)
1. Go to the **Event Graph** tab (not a function — the main graph)
2. You should see **Event Tick** node already there
3. Build:

```
[Event Tick] → [Branch] → Condition: NOT bIsDisabled AND NOT bIsStunned
                              │
                              ├── True → [Add Local Rotation]
                              │            Target: TurretHead
                              │            Delta Rotation: (Pitch=0, Yaw=0.5, Roll=0)
                              │
                              └── False → (nothing)
```

**How**:
1. From Event Tick, drag off → **Branch**
2. For the condition: drag `bIsDisabled` into graph → **NOT Boolean** → then **AND** with another NOT of `bIsStunned`
3. From True → drag off → search **"Add Local Rotation"**
4. Drag `TurretHead` from Components list into the graph
5. Connect TurretHead → Target pin of Add Local Rotation
6. Set Delta Rotation → Yaw = 0.5 (slow rotation)

## Step 4.12 — Save and Place in Level
1. Press **Ctrl+S** to save
2. **Compile** (click the Compile button in toolbar — it should show a green checkmark ✅)
3. Go back to your level
4. Drag `BP_Turret` from Content Browser into the level
5. Place it on the ground somewhere in front of the player start
6. **Play** the game — you should see the turret rotating with a red light!

---

# PHASE 5: LINE TRACE — DETECTING WHAT YOU LOOK AT (20 minutes)

## Step 5.1 — Open Your Character Blueprint
1. The First Person template creates a character. Find it:
   - Look in `Content/FirstPerson/Blueprints/` for `BP_FirstPersonCharacter`
2. Double-click to open it

## Step 5.2 — Add Variables to Character
Add these variables:

| Variable | Type | Default |
|---|---|---|
| `CurrentTarget` | **Actor** (Object Reference) | None |
| `bIsScanning` | Boolean | false |
| `CurrentRAM` | Integer | 10 |
| `MaxRAM` | Integer | 10 |
| `bMenuOpen` | Boolean | false |
| `MainHUDRef` | WBP_MainHUD (Object Reference) | None |

> ⚠️ `MainHUDRef` type won't exist yet — we'll create the widget in Phase 6. You can add this variable later. Skip it for now.

## Step 5.3 — Build the Line Trace (Event Tick)
In the **Event Graph**, find `Event Tick` (or create one by right-clicking → search "Event Tick").

Build this graph:

```
[Event Tick]
    │
    ▼
[Get Player Camera Manager]
    │
    ▼
[Get Camera Location] ────────────────────→ Start (of Line Trace)
    │
    ▼
[Get Forward Vector] → [Multiply] × 3000 → [Add] to Camera Location → End (of Line Trace)
    │
    ▼
[Line Trace By Channel]
    Start: Camera Location
    End: Camera Location + (Forward × 3000)
    Trace Channel: Visibility
    Draw Debug Type: For Duration (TEMPORARY — helps you see the trace)
    │
    ▼
[Branch] → Return Value (did it hit something?)
    │
    ├── True ──→ [Break Hit Result] → Hit Actor
    │                │
    │                ▼
    │            [Does Implement Interface] → Interface: BPI_Hackable
    │                │
    │                ├── True ──→ [SET CurrentTarget] = Hit Actor
    │                │              │
    │                │              ▼
    │                │           [Print String] → "Looking at hackable: " + Actor name
    │                │
    │                └── False ─→ [SET CurrentTarget] = None
    │
    └── False ─→ [SET CurrentTarget] = None
```

**Step by step**:

1. Right-click → search **"Get Player Camera Manager"** → add node
2. Drag off the return value → search **"Get Camera Location"**
3. Drag off camera manager again → search **"Get Actor Forward Vector"**
4. Right-click → search **"Multiply (Vector × Float)"** → set the Float to **3000**
5. Connect Forward Vector → Multiply input
6. Right-click → search **"Add (Vector + Vector)"**
7. Connect Camera Location → A pin, Multiply result → B pin
8. Right-click → search **"Line Trace By Channel"**
9. Connect:
   - Camera Location → **Start**
   - Add result → **End**
   - Trace Channel: leave as **Visibility**
10. From `Return Value` (bool) → drag off → **Branch**
11. From **True** → drag off the `Out Hit` pin → **Break Hit Result**
12. From Break Hit Result → `Hit Actor` → drag off → search **"Does Implement Interface"**
13. In the Does Implement Interface node → set Interface to **BPI_Hackable**
14. From its True/False → set `CurrentTarget` accordingly

## Step 5.4 — Test the Line Trace
1. **Compile** and **Save**
2. Press **Play**
3. Look at your turret — you should see "Looking at hackable: BP_Turret_C_0" printed on screen
4. Look away — the message should stop
5. ✅ If this works, your detection system is ready!

> 💡 **Remove the debug later**: Set `Draw Debug Type` to **None** and remove the Print String nodes once you're confident it works.

---

# PHASE 6: QUICKHACK MENU WIDGET (45 minutes)

This is the MAIN UI piece — the vertical hack selection menu.

## Step 6.1 — Create WBP_HackRow (Individual Row)
1. Go to `Content/Netrunner/UI/`
2. Right-click → **User Interface** → **Widget Blueprint**
3. Name it: `WBP_HackRow`
4. Double-click to open

### Designer Layout:
Switch to the **Designer** tab (top-left area of the Widget editor).

1. Root should be a **Canvas Panel** — delete it
2. From the **Palette** panel (left side), drag in a **Border** as the new root
   - Rename it to `RowBorder`
   - Details → Brush Color: (R=0, G=0, B=0, A=0) — fully transparent by default
   - Padding: 8 on all sides
3. Inside the Border, add a **Horizontal Box**
4. Inside the Horizontal Box, add these children in order:

```
Border "RowBorder"
└── Horizontal Box
    ├── Text Block "HackIcon"
    │     Text: "🔓"
    │     Font Size: 18
    │     Color: White
    │     Size: 30px wide (set Horizontal Box slot → Size → Fill → 0, or use a Size Box)
    │
    ├── Spacer (Width: 10)
    │
    ├── Vertical Box (takes remaining space → slot Fill = 1.0)
    │   ├── Text Block "HackNameText"
    │   │     Text: "HACK"
    │   │     Font Size: 16
    │   │     Color: White
    │   │
    │   └── Text Block "DescriptionText"
    │         Text: "Disable this device"
    │         Font Size: 11
    │         Color: (R=0.4, G=0.55, B=0.6) — muted cyan
    │
    └── Text Block "RAMCostText"
          Text: "2 RAM"
          Font Size: 14
          Color: (R=0, G=0.94, B=1.0) — cyan
          Horizontal Alignment: Right
```

5. **Make variables**: Select each Text Block → in Details panel → check **"Is Variable"** ✅
   - HackNameText ✅
   - DescriptionText ✅
   - RAMCostText ✅
   - RowBorder ✅

### Graph Logic:
Switch to the **Graph** tab.

1. Create a **Custom Event** named `SetupRow`:
   - Add inputs:
     - `HackName` (Text)
     - `Description` (Text)
     - `RAMCost` (Integer)
     - `bIsSelected` (Boolean)
     - `bCanAfford` (Boolean)

2. Build:
```
[SetupRow]
    │
    ├→ [Set Text (HackNameText)] ← HackName
    ├→ [Set Text (DescriptionText)] ← Description
    ├→ [Set Text (RAMCostText)] ← RAMCost → [Format Text] "{0} RAM"
    │
    ├→ [Branch: bIsSelected]
    │   ├ True → [Set Brush Color (RowBorder)] → (R=0, G=0.94, B=1.0, A=0.15) — cyan glow
    │   └ False → [Set Brush Color (RowBorder)] → (R=0, G=0, B=0, A=0) — transparent
    │
    └→ [Branch: bCanAfford]
        ├ True → [Set Opacity (Self)] → 1.0
        └ False → [Set Opacity (Self)] → 0.3
```

**How to do "Format Text"**:
1. Right-click → search **"Format Text"**
2. In the Format pin, type: `{0} RAM`
3. Connect RAMCost (Integer) → drag to the {0} pin → it auto-converts to text

3. **Save** the widget

---

## Step 6.2 — Create WBP_QuickhackMenu (Main Menu)
1. Create another Widget Blueprint: `WBP_QuickhackMenu`
2. Open it in **Designer**

### Layout:
```
Canvas Panel (root)
└── Border "MenuBG"
    Anchor: Right-Center (click the anchor dropdown → pick right-center)
    Position X: -350 (offset from right edge)
    Position Y: -200
    Size: 300 x 400
    Brush Color: (R=0.04, G=0.05, B=0.1, A=0.9) — dark navy, mostly opaque
    
    └── Vertical Box (Padding: 16 all sides)
        ├── Text Block "TargetNameText"
        │     Text: "TARGET"
        │     Font Size: 18
        │     Color: White
        │     ✅ Is Variable
        │
        ├── Spacer (Height: 4)
        │
        ├── Image "Divider1"
        │     Size: (full width × 1px height)
        │     Color: (R=0, G=0.94, B=1.0, A=0.3)
        │
        ├── Spacer (Height: 8)
        │
        ├── Vertical Box "HackListBox"
        │     ✅ Is Variable
        │     (hack rows will be added here dynamically)
        │
        ├── Spacer (Height: 8)
        │
        ├── Image "Divider2" (same as Divider1)
        │
        ├── Spacer (Height: 8)
        │
        ├── Horizontal Box "RAMDisplay"
        │   ├── Text Block "RAMLabel"
        │   │     Text: "RAM"
        │   │     Font Size: 12
        │   │     Color: (R=0.4, G=0.55, B=0.6)
        │   │
        │   ├── Spacer (Width: 8)
        │   │
        │   └── Text Block "RAMValueText"
        │         Text: "10/10"
        │         Font Size: 14
        │         Color: Cyan
        │         ✅ Is Variable
        │
        ├── Spacer (Height: 8)
        │
        └── Text Block "ControlsHint"
              Text: "[↑↓] Select  [F] Execute  [ESC] Close"
              Font Size: 10
              Color: (R=0.3, G=0.4, B=0.5) — dim
```

### Variables:
| Variable | Type | Default |
|---|---|---|
| `SelectedIndex` | Integer | 0 |
| `HackOptions` | Array of S_HackOption | Empty |
| `HackRowWidgets` | Array of WBP_HackRow | Empty |
| `TargetActor` | Actor (Object Reference) | None |
| `CurrentRAM` | Integer | 10 |

### Graph — Custom Events:

#### Event: `OpenMenu`
Inputs: `Target` (Actor), `Options` (Array of S_HackOption), `PlayerRAM` (Integer)

```
[OpenMenu]
    │
    ├→ SET TargetActor = Target
    ├→ SET HackOptions = Options
    ├→ SET CurrentRAM = PlayerRAM
    ├→ SET SelectedIndex = 0
    │
    ├→ [Get Object Name (BPI_Hackable)] on Target → [Set Text (TargetNameText)]
    │   (Right-click → search "Get Object Name (Message)" — this calls the interface)
    │
    ├→ [Set Text (RAMValueText)] → Format Text: "{0}/{1}" with CurrentRAM and 10
    │
    ├→ [Clear Children (HackListBox)] — remove any old rows
    ├→ [Clear Array (HackRowWidgets)]
    │
    ├→ [For Each Loop] on HackOptions array
    │       │
    │       ▼ Loop Body:
    │   [Create Widget] → Class: WBP_HackRow
    │       │
    │       ▼
    │   [Call SetupRow on the new widget]
    │       HackName: Array Element → HackName
    │       Description: Array Element → Description
    │       RAMCost: Array Element → RAMCost
    │       bIsSelected: (Array Index == SelectedIndex)
    │       bCanAfford: (CurrentRAM >= Array Element → RAMCost)
    │       │
    │       ▼
    │   [Add Child to Vertical Box (HackListBox)] ← the new widget
    │   [Add to Array (HackRowWidgets)] ← store reference
    │
    ├→ [Set Visibility: Self] → Visible
    │
    └→ [Set Input Mode: Game and UI] (on Player Controller)
```

**How to call the interface function**:
1. Drag `TargetActor` variable into the graph → Get
2. Drag off it → search **"Get Object Name (Message)"** — the "(Message)" version means it calls through the interface
3. This returns the Text you set up in the turret

#### Event: `NavigateUp`
```
[NavigateUp]
    │
    └→ SET SelectedIndex = [Clamp] (SelectedIndex - 1, Min=0, Max=HackOptions.Length - 1)
        │
        └→ [Call RefreshRows]
```

#### Event: `NavigateDown`
```
[NavigateDown]
    │
    └→ SET SelectedIndex = [Clamp] (SelectedIndex + 1, Min=0, Max=HackOptions.Length - 1)
        │
        └→ [Call RefreshRows]
```

#### Function: `RefreshRows`
```
[RefreshRows]
    │
    └→ [For Each Loop] on HackRowWidgets
            │
            ▼ Loop Body:
        [Call SetupRow on HackRowWidgets[Array Index]]
            HackName: HackOptions[Array Index] → HackName
            Description: HackOptions[Array Index] → Description
            RAMCost: HackOptions[Array Index] → RAMCost
            bIsSelected: (Array Index == SelectedIndex) ← use "Equal (Integer)" node
            bCanAfford: (CurrentRAM >= HackOptions[Array Index] → RAMCost)
```

#### Event: `ConfirmSelection`
This is called when the player presses F to execute a hack.

```
[ConfirmSelection]
    │
    ▼
[GET] HackOptions[SelectedIndex] → Break S_HackOption
    │
    ▼
[Branch] → CurrentRAM >= RAMCost
    │
    ├── True ──→ [Execute Hack (Message)] on TargetActor
    │               Input: HackType from the struct
    │               │
    │               ▼
    │            [Print String] "Hack executed!"
    │               │
    │               ▼
    │            [CloseMenu] (custom event)
    │               │
    │               ▼
    │            → Return the RAMCost to the character
    │              (we'll handle this with an Event Dispatcher)
    │
    └── False ─→ [Print String] "Not enough RAM!"
                  (optionally flash the RAM text red)
```

#### Event: `CloseMenu`
```
[CloseMenu]
    │
    ├→ [Set Visibility: Self] → Hidden
    ├→ [Set Input Mode: Game Only] (on Player Controller)
    └→ SET TargetActor = None
```

3. **Save** the widget

---

## Step 6.3 — Create an Event Dispatcher for RAM Deduction
1. In `WBP_QuickhackMenu`, go to **My Blueprint** panel
2. Click **+ Event Dispatcher** → name it `OnHackExecuted`
3. Click the dispatcher → in Details → add an input:
   - `RAMCost` (Integer)
   
4. In the `ConfirmSelection` event, after Execute Hack succeeds:
   - Drag `OnHackExecuted` into the graph → select **Call**
   - Connect RAMCost to it

---

# PHASE 7: CONNECTING EVERYTHING (30 minutes)

## Step 7.1 — Create the Main HUD Widget
1. Create Widget Blueprint: `WBP_MainHUD`
2. Designer:

```
Canvas Panel (root)
├── WBP_QuickhackMenu "QuickhackMenu"
│     Anchor: Full screen (stretch)
│     Visibility: Collapsed (hidden by default)
│     ✅ Is Variable
│
├── Text Block "RAMDisplayText"
│     Anchor: Top-Right
│     Position: (-120, 20)
│     Text: "RAM: 10/10"
│     Font Size: 16
│     Color: Cyan
│     ✅ Is Variable
│
├── Text Block "PromptText"
│     Anchor: Bottom-Center
│     Position: (0, -60)
│     Text: "[F] QUICKHACK"
│     Font Size: 14
│     Color: Cyan
│     Visibility: Collapsed
│     ✅ Is Variable
│
└── Text Block "CrosshairDot"
      Anchor: Center
      Text: "+"
      Font Size: 20
      Color: Cyan (with slight opacity)
```

3. **Save**

## Step 7.2 — Wire Up the Character Blueprint
Open `BP_FirstPersonCharacter` again.

### Add the HUD on BeginPlay:
```
[Event BeginPlay]
    │
    ▼
[Create Widget] → Class: WBP_MainHUD → Return: Promote to Variable "MainHUDRef"
    │
    ▼
[Add to Viewport] ← MainHUDRef
    │
    ▼
[Set Timer by Function Name] → "RegenerateRAM", Time: 2.0, Looping: ✅
```

### Add Input Actions (Enhanced Input or Key Events):

**For simplicity, use key events** (we can upgrade to Enhanced Input later):

#### F Key — Open QuickHack Menu:
```
[InputAction F (Pressed)]
    │
    ▼
[Branch] → Is CurrentTarget valid? (use "IsValid" node)
    │
    ├── True ──→ [Branch] → Is bMenuOpen?
    │               │
    │               ├── True → (menu is already open — execute selection)
    │               │           [Get QuickhackMenu from MainHUDRef]
    │               │               → [Call ConfirmSelection]
    │               │
    │               └── False → (open the menu)
    │                           [Get HackOptions (Message)] on CurrentTarget
    │                               → Returns array of S_HackOption
    │                           [Get QuickhackMenu from MainHUDRef]
    │                               → [Call OpenMenu]
    │                                   Target: CurrentTarget
    │                                   Options: the array
    │                                   PlayerRAM: CurrentRAM
    │                           [SET bMenuOpen = true]
    │
    └── False ─→ (nothing — not looking at anything)
```

**How to get QuickhackMenu from MainHUDRef**:
1. Drag `MainHUDRef` into graph → Get
2. Drag off it → search for `QuickhackMenu` (it's a variable on WBP_MainHUD) → Get

#### Escape Key — Close Menu:
```
[InputAction Escape (Pressed)]
    │
    ▼
[Branch] → bMenuOpen?
    ├── True → [Get QuickhackMenu] → [Call CloseMenu]
    │          [SET bMenuOpen = false]
    └── False → (nothing)
```

#### Mouse Scroll — Navigate Menu:
```
[InputAction MouseScrollUp (Pressed)]
    │
    ▼
[Branch] → bMenuOpen?
    ├── True → [Get QuickhackMenu] → [Call NavigateUp]
    └── False → (nothing)

[InputAction MouseScrollDown (Pressed)]
    │
    ▼
[Branch] → bMenuOpen?
    ├── True → [Get QuickhackMenu] → [Call NavigateDown]
    └── False → (nothing)
```

### Show/Hide Interaction Prompt:
Add this to the end of your Line Trace logic:

```
After setting CurrentTarget successfully:
    → [Get PromptText from MainHUDRef] → [Set Visibility: Visible]

After setting CurrentTarget to None:
    → [Get PromptText from MainHUDRef] → [Set Visibility: Collapsed]
```

### RAM Deduction — Bind to Event Dispatcher:
After creating the HUD widget in BeginPlay:

```
[Get QuickhackMenu from MainHUDRef]
    → [Bind Event to OnHackExecuted]
        → Create Custom Event: "OnHackUsed" with input RAMCost (Integer)
            │
            ▼
        [SET CurrentRAM] = CurrentRAM - RAMCost
            │
            ▼
        [Clamp] CurrentRAM between 0 and MaxRAM
            │
            ▼
        [Update RAM Display] (set the RAMDisplayText)
            │
            ▼
        [SET bMenuOpen = false]
```

### RAM Regeneration Function:
Create a function called `RegenerateRAM`:
```
[RegenerateRAM]
    │
    ▼
[Branch] → CurrentRAM < MaxRAM
    ├── True → SET CurrentRAM = CurrentRAM + 1
    │          → Update RAM Display text
    └── False → (nothing — already full)
```

---

# PHASE 8: TEST EVERYTHING (15 minutes)

## Step 8.1 — Compile All Blueprints
1. Open each Blueprint and click **Compile**:
   - `BP_Turret` → Compile ✅
   - `WBP_HackRow` → Compile ✅
   - `WBP_QuickhackMenu` → Compile ✅
   - `WBP_MainHUD` → Compile ✅
   - `BP_FirstPersonCharacter` → Compile ✅
2. Fix any errors (red nodes = disconnected or wrong types)

## Step 8.2 — Place Turrets in Level
1. Drag `BP_Turret` into the level — place 3 of them
2. Select each one → in Details panel → change `TurretName`:
   - "TURRET-01"
   - "TURRET-02"  
   - "TURRET-03"

## Step 8.3 — Play and Test
1. Press **Play**
2. Walk up to a turret — look at it
3. You should see **"[F] QUICKHACK"** prompt appear
4. Press **F** — the QuickHack menu should appear
5. **Scroll mouse wheel** up/down — selection should change
6. Press **F** again — the selected hack should execute
7. The turret light should change color based on which hack you used
8. RAM should decrease
9. Press **Escape** to close menu without hacking

### Debugging Checklist:
| Test | Expected | If Not Working |
|---|---|---|
| Look at turret | "[F] QUICKHACK" appears | Check line trace distance and interface implementation |
| Press F | Menu opens with 3 options | Check if CurrentTarget is valid, check widget visibility |
| Scroll wheel | Selection highlight moves | Check NavigateUp/Down events |
| Press F again | Hack executes, turret changes | Check ExecuteHack interface, check ConfirmSelection |
| RAM decreases | Number goes down | Check Event Dispatcher binding |
| Escape | Menu closes | Check CloseMenu event |
| RAM regenerates | Number goes up over time | Check RegenerateRAM timer |

---

# PHASE 9: VISUAL POLISH (Optional but makes it portfolio-worthy)

## Step 9.1 — Menu Slide-In Animation
1. Open `WBP_QuickhackMenu`
2. Go to **Animations** tab (bottom of Designer)
3. Click **+ Animation** → name it `SlideIn`
4. Select `MenuBG` border
5. At time 0s: Set **Render Transform → Translation X** to **300** (off-screen right)
6. Move the timeline to 0.2s
7. Set Translation X to **0** (final position)
8. Right-click the keyframe → set curve to **Ease Out**

In the Graph:
```
In OpenMenu event, after Set Visibility:
    → [Play Animation] → SlideIn, Play Mode: Forward
```

## Step 9.2 — Selection Sound Effect
1. Import any click/tick sound effect (free from freesound.org)
2. Place it in `Content/Netrunner/Audio/`
3. In NavigateUp and NavigateDown events:
```
→ [Play Sound 2D] → Sound: your click sound
```

## Step 9.3 — Object Glow When Targeted
1. Open `BP_Turret`
2. In Event Graph, add a custom event `SetHighlight`:
   - Input: `bHighlighted` (Boolean)

```
[SetHighlight]
    │
    ▼
[Branch] → bHighlighted
    ├── True → [Set Render Custom Depth Pass] on TurretBase → true
    │          [Set Custom Depth Stencil Value] = 1
    │          (Also do same for TurretHead)
    │
    └── False → [Set Render Custom Depth Pass] → false
```

3. In `BP_FirstPersonCharacter`, after the line trace:
   - When you SET CurrentTarget to a new actor → call SetHighlight(true) on it
   - When you SET CurrentTarget to None → call SetHighlight(false) on the OLD target (save previous target first)

---

# PHASE 10: FINAL CHECKLIST ✅

Before submitting your thesis:

- [ ] All 3 turrets hackable in the level
- [ ] QuickHack menu appears when pressing F while looking at turret
- [ ] Menu shows correct turret name
- [ ] Selection moves with scroll wheel
- [ ] "HACK" disables turret (green light, stops rotating)
- [ ] "OVERHEAT" causes ticking damage then destruction (orange → dark red)
- [ ] "SHOCK" temporarily stuns (blue light, resumes after 3s)
- [ ] RAM depletes on hack use
- [ ] Grayed-out options when RAM is insufficient
- [ ] RAM regenerates over time
- [ ] Menu closes on Escape
- [ ] Menu closes after executing a hack
- [ ] No crashes or errors in Output Log

---

# 🎓 Summary: Total Build Time

| Phase | Time | What You Built |
|---|---|---|
| 1. Project Setup | 15 min | UE5 project with folders |
| 2. Enums & Structs | 10 min | Data types for hack system |
| 3. Interface | 10 min | Communication contract |
| 4. Turret | 30 min | Hackable object with 3 effects |
| 5. Line Trace | 20 min | Look-at detection |
| 6. Menu Widget | 45 min | The main QuickHack UI |
| 7. Connecting | 30 min | Everything wired together |
| 8. Testing | 15 min | Verify everything works |
| 9. Polish | 30+ min | Animations, sounds, glow |
| **Total** | **~3.5 hours** | **Working QuickHack System** |

> [!TIP]
> **For a beginner, expect 2-3x this time** as you learn the editor. Don't rush — understanding WHY each node exists is more important than speed. Your thesis is about the design process, not the speed.
