# NETRUNNER — Simple Step-by-Step
## Every action numbered. No skipping. No confusion.

> ✅ You already completed: Project setup, Enums, Structs, Interface
> 📍 Start here: Turret Blueprint

---

# TURRET — Interface Functions

You should have `BP_Turret` open. Components, Variables, and HackOption default value are already set up.

---

## GetObjectName Function

1. Left panel → INTERFACES → double-click `GetObjectName`
2. You see: purple `GetObjectName` node connected to `Return Node`
3. From left panel VARIABLES → drag `TurretName` into graph → pick **Get**
4. Connect: `TurretName` **text pin** → Return Node **ObjectName pin**
5. Done ✅

---

## GetHackOptions Function

1. Left panel → INTERFACES → double-click `GetHackOptions`
2. You see: purple `GetHackOptions` node connected to `Return Node`
3. From left panel VARIABLES → drag `HackOption` into graph → pick **Get**
4. Connect: `HackOption` **pin** → Return Node **HackOption pin**
5. Done ✅

---

## IsHacked Function

1. Left panel → INTERFACES → double-click `IsHacked`
2. You see: purple `IsHacked` node connected to `Return Node`
3. From left panel VARIABLES → drag `bIsDestroyed` into graph → pick **Get**
4. Connect: `bIsDestroyed` **red pin** → Return Node **bIsHacked pin**
5. Done ✅

---

## ExecuteHack Function (redo if needed)

1. Left panel → INTERFACES → double-click `ExecuteHack`
2. Delete everything (Ctrl+A → Delete). The purple node reappears.

**Action 1:** Right-click empty space → search `Branch` → place it
**Action 2:** Connect: `ExecuteHack` **▶** → `Branch` **▶**
**Action 3:** From VARIABLES drag `bIsDestroyed` → pick **Get**
**Action 4:** Connect: `bIsDestroyed` **red pin** → `Branch` **Condition pin**
**Action 5:** Right-click → search `Return Node` → place it right of True
**Action 6:** Connect: `Branch` **True ▶** → `Return Node` **▶**
**Action 7:** On this Return Node: leave Success **UNCHECKED** ☐
**Action 8:** Right-click → search `Set bIsDestroyed` → place it below
**Action 9:** Connect: `Branch` **False ▶** → `Set bIsDestroyed` **▶**
**Action 10:** On Set bIsDestroyed: **check the checkbox** ✅
**Action 11:** Right-click → search `Set Light Color` → place it
**Action 12:** Connect: `Set bIsDestroyed` **▶** → `Set Light Color` **▶**
**Action 13:** From COMPONENTS panel (top-left) drag `PointLight` into graph
**Action 14:** Connect: `PointLight` **blue pin** → `Set Light Color` **Target pin**
**Action 15:** Click color bar on Set Light Color → set **R=0.1, G=0.0, B=0.0**
**Action 16:** Right-click → search `Return Node` → place it (second one)
**Action 17:** Connect: `Set Light Color` **▶** → second `Return Node` **▶**
**Action 18:** On this Return Node: **check Success** ✅

```
[ExecuteHack]──▶──[Branch]──True──▶──[Return Node] Success ☐
                      │
                      Condition ← [bIsDestroyed]
                      │
                      False──▶──[Set bIsDestroyed ✅]──▶──[Set Light Color dark]──▶──[Return Node] Success ✅
                                                                ↑
                                                         [PointLight]
```

---

## Turret Rotation (Event Tick)

1. Click the **EventGraph** tab at the top (NOT the ExecuteHack tab)
2. You should see **Event Tick** node (yellow-red node). If not, right-click → search `Event Tick`

**Action 1:** Right-click → search `Branch` → place it
**Action 2:** Connect: `Event Tick` **▶** → `Branch` **▶**
**Action 3:** From VARIABLES drag `bIsDestroyed` → pick **Get**
**Action 4:** Right-click → search `NOT Boolean` → place it
**Action 5:** Connect: `bIsDestroyed` **red pin** → `NOT Boolean` **input pin**
**Action 6:** Connect: `NOT Boolean` **output pin** → `Branch` **Condition pin**
**Action 7:** Right-click → search `AddLocalRotation` → place it
**Action 8:** Connect: `Branch` **True ▶** → `AddLocalRotation` **▶**
**Action 9:** From COMPONENTS drag `Cylinder` (or your turret gun mesh) into graph
**Action 10:** Connect: `Cylinder` → `AddLocalRotation` **Target pin**
**Action 11:** On AddLocalRotation → Delta Rotation → set **Yaw = 0.5** (leave Pitch and Roll at 0)

```
[Event Tick]──▶──[Branch]──True──▶──[AddLocalRotation] Yaw=0.5
                     │                      ↑
                     Condition ← [NOT]←[bIsDestroyed]    Target ← [Cylinder]
                     │
                     False── (nothing, leave empty)
```

12. Click **Compile** → green checkmark ✅
13. Click **Save** (Ctrl+S)
14. Go to your level → drag `BP_Turret` from Content Browser into the world
15. Press **Play** → turret should rotate with red light ✅

---

# LOCKED DOOR — Full Build

## Create the Blueprint

**Action 1:** Go to `Content/Netrunner/Blueprints/` in Content Browser
**Action 2:** Right-click → **Blueprint Class** → pick **Actor**
**Action 3:** Name it: `BP_LockedDoor`
**Action 4:** Double-click to open it

## Add Interface

**Action 5:** Click **Class Settings** (top toolbar)
**Action 6:** Details panel right side → find **Interfaces** → click **Add**
**Action 7:** Search `BPI_Hackable` → select it

## Add Components

**Action 8:** Components panel → click **+ Add** → search `Static Mesh` → name it `DoorFrame`
**Action 9:** Select DoorFrame → Details panel → Static Mesh → click dropdown → search `Cube`
**Action 10:** Scale: X=1.5, Y=0.15, Z=2.5

**Action 11:** **+ Add** → `Static Mesh` → name it `DoorPanel`
**Action 12:** Drag `DoorPanel` ON TOP of `DoorFrame` in the component list (makes it a child)
**Action 13:** Static Mesh → `Cube`
**Action 14:** Scale: X=1.3, Y=0.1, Z=2.3

**Action 15:** **+ Add** → `Point Light` → name it `DoorLight`
**Action 16:** Light Color: **Red**
**Action 17:** Intensity: **3000**
**Action 18:** Location Z: **200**

## Add Variables

**Action 19:** Left panel → **+ Variable** → name: `DoorName` → type: **Text**
**Action 20:** Click DoorName → Details → **check Instance Editable** ✅
**Action 21:** Click **Compile** (must compile before setting defaults)
**Action 22:** Click DoorName → Details → Default Value → type: `LOCKED DOOR`

**Action 23:** **+ Variable** → name: `bIsUnlocked` → type: **Boolean** → default: unchecked ☐

**Action 24:** **+ Variable** → name: `HackOption` → type: **S_HackOption**
**Action 25:** Click **Compile**
**Action 26:** Click HackOption → Details → Default Value → fill in:
- HackName: `UNLOCK`
- HackType: `UnlockDoor`
- RAMCost: `2`
- Duration: `0`
- Description: `Bypass electronic lock`

## Interface Functions

### GetObjectName
**Action 27:** Left panel → INTERFACES → double-click `GetObjectName`
**Action 28:** Drag `DoorName` from VARIABLES → **Get**
**Action 29:** Connect: `DoorName` → Return Node `ObjectName` pin

### GetHackOptions
**Action 30:** Double-click `GetHackOptions`
**Action 31:** Drag `HackOption` → **Get**
**Action 32:** Connect: `HackOption` → Return Node `HackOption` pin

### IsHacked
**Action 33:** Double-click `IsHacked`
**Action 34:** Drag `bIsUnlocked` → **Get**
**Action 35:** Connect: `bIsUnlocked` → Return Node `bIsHacked` pin

### ExecuteHack
**Action 36:** Double-click `ExecuteHack`
**Action 37:** Delete everything (Ctrl+A → Delete)

**Action 38:** Right-click → search `Branch` → place it
**Action 39:** Connect: `ExecuteHack` **▶** → `Branch` **▶**
**Action 40:** Drag `bIsUnlocked` from VARIABLES → **Get**
**Action 41:** Connect: `bIsUnlocked` **red pin** → `Branch` **Condition pin**
**Action 42:** Right-click → `Return Node` → place right of True
**Action 43:** Connect: `Branch` **True ▶** → `Return Node` **▶**
**Action 44:** Leave Success **UNCHECKED** ☐

**Action 45:** Right-click → search `Set bIsUnlocked` → place below
**Action 46:** Connect: `Branch` **False ▶** → `Set bIsUnlocked` **▶**
**Action 47:** **Check the checkbox** ✅ on Set bIsUnlocked

**Action 48:** Right-click → search `Set Light Color` → place it
**Action 49:** Connect: `Set bIsUnlocked` **▶** → `Set Light Color` **▶**
**Action 50:** From COMPONENTS drag `DoorLight` into graph
**Action 51:** Connect: `DoorLight` → `Set Light Color` **Target pin**
**Action 52:** Click color bar → **R=0.2, G=1.0, B=0.5** (green)

**Action 53:** Right-click → search `Set Relative Location` → place it
**Action 54:** Connect: `Set Light Color` **▶** → `Set Relative Location` **▶**
**Action 55:** From COMPONENTS drag `DoorPanel` into graph
**Action 56:** Connect: `DoorPanel` → `Set Relative Location` **Target pin**
**Action 57:** New Location → set **Y = 150** (X=0, Z=0) — this slides the door sideways

**Action 58:** Right-click → `Return Node` → place it
**Action 59:** Connect: `Set Relative Location` **▶** → `Return Node` **▶**
**Action 60:** **Check Success** ✅

```
[ExecuteHack]──▶──[Branch]──True──▶──[Return Node] Success ☐
                      │
                      Condition ← [bIsUnlocked]
                      │
                      False──▶──[Set bIsUnlocked ✅]──▶──[Set Light Color green]──▶──[Set Relative Location Y=150]──▶──[Return Node] Success ✅
                                                               ↑                           ↑
                                                          [DoorLight]                  [DoorPanel]
```

> Note: This makes the door jump instantly. For a smooth slide animation, we can add a Timeline later. For now, instant is fine to test!

**Action 61:** Click **Compile** ✅
**Action 62:** Click **Save**
**Action 63:** Drag `BP_LockedDoor` into your level
**Action 64:** Press Play → you should see a door-shaped wall with red light ✅

---

# DATA TERMINAL — Full Build

## Create the Blueprint

**Action 1:** Content Browser → `Content/Netrunner/Blueprints/`
**Action 2:** Right-click → **Blueprint Class** → **Actor**
**Action 3:** Name: `BP_DataTerminal`
**Action 4:** Double-click to open

## Add Interface

**Action 5:** **Class Settings** → Interfaces → **Add** → `BPI_Hackable`

## Add Components

**Action 6:** **+ Add** → `Static Mesh` → name: `TerminalBody`
**Action 7:** Static Mesh: `Cube`
**Action 8:** Scale: X=0.4, Y=0.3, Z=1.0

**Action 9:** **+ Add** → `Point Light` → name: `ScreenGlow`
**Action 10:** Light Color: **amber/gold** (R=1.0, G=0.7, B=0.0)
**Action 11:** Intensity: **2000**
**Action 12:** Location: Z=60

## Add Variables

**Action 13:** **+ Variable** → `TerminalName` → **Text** → Instance Editable ✅
**Action 14:** **+ Variable** → `bIsExtracted` → **Boolean** → default: ☐
**Action 15:** **+ Variable** → `bIsExtracting` → **Boolean** → default: ☐
**Action 16:** **+ Variable** → `ExtractProgress` → **Float** → default: 0.0
**Action 17:** **+ Variable** → `HackOption` → **S_HackOption**
**Action 18:** Click **Compile**
**Action 19:** Set TerminalName default: `DATA TERMINAL`
**Action 20:** Set HackOption defaults:
- HackName: `EXTRACT DATA`
- HackType: `ExtractData`
- RAMCost: `3`
- Duration: `4.0`
- Description: `Download classified intel`

## Interface Functions

### GetObjectName
**Action 21:** Double-click `GetObjectName`
**Action 22:** Drag `TerminalName` → Get → connect to Return Node `ObjectName`

### GetHackOptions
**Action 23:** Double-click `GetHackOptions`
**Action 24:** Drag `HackOption` → Get → connect to Return Node `HackOption`

### IsHacked
**Action 25:** Double-click `IsHacked`
**Action 26:** Drag `bIsExtracted` → Get → connect to Return Node `bIsHacked`

### ExecuteHack
**Action 27:** Double-click `ExecuteHack`
**Action 28:** Delete everything (Ctrl+A → Delete)

**Action 29:** Right-click → `Branch`
**Action 30:** Connect: `ExecuteHack` **▶** → `Branch` **▶**
**Action 31:** Drag `bIsExtracted` → Get
**Action 32:** Drag `bIsExtracting` → Get
**Action 33:** Right-click → search `OR Boolean`
**Action 34:** Connect: `bIsExtracted` → `OR Boolean` **A pin**
**Action 35:** Connect: `bIsExtracting` → `OR Boolean` **B pin**
**Action 36:** Connect: `OR Boolean` **output** → `Branch` **Condition pin**

**Action 37:** Right-click → `Return Node` → place right of True
**Action 38:** Connect: `Branch` **True ▶** → `Return Node` **▶**
**Action 39:** Leave Success **UNCHECKED** ☐

**Action 40:** Right-click → `Set bIsExtracting` → place below
**Action 41:** Connect: `Branch` **False ▶** → `Set bIsExtracting` **▶**
**Action 42:** **Check the checkbox** ✅

**Action 43:** Right-click → `Set ExtractProgress`
**Action 44:** Connect: `Set bIsExtracting` **▶** → `Set ExtractProgress` **▶**
**Action 45:** Leave value at **0.0**

**Action 46:** Right-click → search `Set Timer by Function Name`
**Action 47:** Connect: `Set ExtractProgress` **▶** → `Set Timer` **▶**
**Action 48:** In the Set Timer node:
- Function Name: type exactly `ExtractTick`
- Time: `0.5`
- Looping: **check ✅**

**Action 49:** Right-click → `Return Node` (second one)
**Action 50:** Connect: `Set Timer` **▶** → `Return Node` **▶**
**Action 51:** **Check Success** ✅

```
[ExecuteHack]──▶──[Branch]──True──▶──[Return Node] ☐
                      │
                      Condition ← [OR]←[bIsExtracted] + [bIsExtracting]
                      │
                      False──▶──[Set bIsExtracting ✅]──▶──[Set ExtractProgress=0]──▶──[Set Timer "ExtractTick" 0.5s Loop]──▶──[Return Node] ✅
```

## Create ExtractTick Function

**Action 52:** Left panel → click **+ Function** → name: `ExtractTick`
**Action 53:** You see a purple `ExtractTick` entry node

**Action 54:** Drag `ExtractProgress` from VARIABLES → **Get**
**Action 55:** Right-click → search `Float + Float` (Add)
**Action 56:** Connect: `ExtractProgress` → Add **A pin**
**Action 57:** Set Add **B pin** to `0.125` (this means each tick adds 12.5%, so after 8 ticks at 0.5s = 4 seconds total)

**Action 58:** Right-click → search `Set ExtractProgress`
**Action 59:** Connect: `ExtractTick` **▶** → `Set ExtractProgress` **▶**
**Action 60:** Connect: Add result → `Set ExtractProgress` **value pin**

**Action 61:** Right-click → `Print String`
**Action 62:** Connect: `Set ExtractProgress` **▶** → `Print String` **▶**
**Action 63:** In String: type `Extracting...` (for debug, we'll remove later)

**Action 64:** Right-click → `Branch`
**Action 65:** Connect: `Print String` **▶** → `Branch` **▶**
**Action 66:** Right-click → search `Float >= Float` (Greater Equal)
**Action 67:** Drag `ExtractProgress` → **Get** (another one)
**Action 68:** Connect: `ExtractProgress` → Greater Equal **A pin**
**Action 69:** Set Greater Equal **B pin** to `1.0`
**Action 70:** Connect: Greater Equal **output** → Branch **Condition pin**

**Action 71:** Branch **True ▶** (extraction is done!):

**Action 72:** Right-click → `Clear Timer by Function Name`
**Action 73:** Connect: Branch **True ▶** → `Clear Timer` **▶**
**Action 74:** Function Name: type exactly `ExtractTick`

**Action 75:** Right-click → `Set bIsExtracted`
**Action 76:** Connect: `Clear Timer` **▶** → `Set bIsExtracted` **▶**
**Action 77:** **Check the checkbox** ✅

**Action 78:** Right-click → `Set bIsExtracting`
**Action 79:** Connect: `Set bIsExtracted` **▶** → `Set bIsExtracting` **▶**
**Action 80:** **Leave UNCHECKED** ☐ (no longer extracting)

**Action 81:** Right-click → `Set Light Color`
**Action 82:** Connect: `Set bIsExtracting` **▶** → `Set Light Color` **▶**
**Action 83:** From COMPONENTS drag `ScreenGlow` into graph
**Action 84:** Connect: `ScreenGlow` → `Set Light Color` **Target**
**Action 85:** Color: **R=0.2, G=1.0, B=0.5** (green = done)

**Action 86:** Right-click → `Print String`
**Action 87:** Connect: `Set Light Color` **▶** → `Print String` **▶**
**Action 88:** String: `DATA EXTRACTED!`

Branch **False** → leave empty (timer keeps ticking)

```
[ExtractTick]──▶──[Set ExtractProgress += 0.125]──▶──[Print "Extracting..."]──▶──[Branch]
                                                                                     │
                                                                            Condition ← [ExtractProgress >= 1.0]
                                                                                     │
                                                              True──▶──[Clear Timer]──▶──[Set bIsExtracted ✅]──▶──[Set bIsExtracting ☐]──▶──[Set Light Color green]──▶──[Print "DATA EXTRACTED!"]
                                                                                     │
                                                              False── (empty)
```

**Action 89:** Click **Compile** ✅
**Action 90:** **Save**
**Action 91:** Drag `BP_DataTerminal` into your level
**Action 92:** Press Play → terminal with amber glow should appear ✅

---

# LINE TRACE — Detecting Objects

## Open Character Blueprint

**Action 1:** Find `BP_FirstPersonCharacter` in Content Browser (look in `Content/FirstPerson/Blueprints/`)
**Action 2:** Double-click to open

## Add Variables

**Action 3:** **+ Variable** → `CurrentTarget` → type: **Actor** (Object Reference) → default: None
**Action 4:** **+ Variable** → `bMenuOpen` → type: **Boolean** → default: ☐
**Action 5:** **+ Variable** → `CurrentRAM` → type: **Integer** → default: `10`
**Action 6:** **+ Variable** → `MaxRAM` → type: **Integer** → default: `10`
**Action 7:** Click **Compile**

## Build the Line Trace

**Action 8:** Click **EventGraph** tab
**Action 9:** Find `Event Tick` node (should already exist)

**Action 10:** Right-click → `Branch`
**Action 11:** Connect: `Event Tick` **▶** → `Branch` **▶**
**Action 12:** Drag `bMenuOpen` → **Get**
**Action 13:** Right-click → `NOT Boolean`
**Action 14:** Connect: `bMenuOpen` → `NOT Boolean` input
**Action 15:** Connect: `NOT Boolean` output → Branch **Condition**

**Action 16:** Right-click → search `GetPlayerCameraManager`
**Action 17:** Connect: Branch **True ▶** → `GetPlayerCameraManager` **▶**

Wait — `GetPlayerCameraManager` doesn't have an exec pin. Let me fix this:

**Action 16 (corrected):** Right-click → search `Get Player Camera Manager` → place it (no exec pin, just a blue output — that's fine)
**Action 17:** Drag off the **blue return value** → search `Get Camera Location` → place it (returns a vector)
**Action 18:** Drag off the blue return value of GetPlayerCameraManager again → search `Get Actor Forward Vector`

**Action 19:** Right-click → search `Multiply (Vector * Float)` → place it
**Action 20:** Connect: `Get Actor Forward Vector` **vector output** → Multiply **A pin**
**Action 21:** Set Multiply **B pin** to `3000.0`

**Action 22:** Right-click → search `Add (Vector + Vector)` → place it
**Action 23:** Connect: `Get Camera Location` **output** → Add **A pin**
**Action 24:** Connect: Multiply **result** → Add **B pin**

**Action 25:** Right-click → search `Line Trace By Channel` → place it
**Action 26:** Connect: Branch **True ▶** → `Line Trace By Channel` **▶**
**Action 27:** Connect: `Get Camera Location` **output** → Line Trace **Start pin**
**Action 28:** Connect: Add **result** → Line Trace **End pin**

**Action 29:** Right-click → `Branch` (a second one)
**Action 30:** Connect: `Line Trace By Channel` **▶** → second `Branch` **▶**
**Action 31:** Connect: `Line Trace By Channel` **Return Value** (red bool pin) → second Branch **Condition**

**Action 32:** Drag off `Line Trace By Channel` **Out Hit** pin → search `Break Hit Result`
**Action 33:** Find `Hit Actor` on the Break Hit Result node

**Action 34:** Drag off `Hit Actor` **blue pin** → search `Does Implement Interface`
**Action 35:** In Does Implement Interface → set Interface to **BPI_Hackable**

**Action 36:** Right-click → `Branch` (third one)
**Action 37:** Connect: second Branch **True ▶** → third Branch **▶**
**Action 38:** Connect: `Does Implement Interface` **output bool** → third Branch **Condition**

**Action 39:** Right-click → `Set CurrentTarget`
**Action 40:** Connect: third Branch **True ▶** → `Set CurrentTarget` **▶**
**Action 41:** Connect: `Hit Actor` **blue pin** → `Set CurrentTarget` **value pin**

**Action 42:** Right-click → `Set CurrentTarget` (another one)
**Action 43:** Connect: third Branch **False ▶** → this `Set CurrentTarget` **▶**
**Action 44:** Leave value as **None** (don't connect anything to value pin)

**Action 45:** Right-click → `Set CurrentTarget` (another one)
**Action 46:** Connect: second Branch **False ▶** → this `Set CurrentTarget` **▶**
**Action 47:** Leave value as **None**

```
[Event Tick]──▶──[Branch NOT bMenuOpen]
                      │
                      True──▶──[Line Trace By Channel]──▶──[Branch: hit?]
                                  Start ← [Camera Location]         │
                                  End ← [Camera Loc + Forward*3000] ├── True──▶──[Branch: implements BPI_Hackable?]
                                                                    │               │
                                                                    │               ├── True──▶──[Set CurrentTarget = Hit Actor]
                                                                    │               │
                                                                    │               └── False──▶──[Set CurrentTarget = None]
                                                                    │
                                                                    └── False──▶──[Set CurrentTarget = None]
```

**Action 48:** Compile ✅ → Save
**Action 49:** Press Play → look at your turret → add a temporary `Print String` after Set CurrentTarget to verify "TARGET FOUND" prints ✅

---

# QUICKHACK MENU WIDGET

## Create the Widget

**Action 1:** Content Browser → `Content/Netrunner/UI/`
**Action 2:** Right-click → **User Interface** → **Widget Blueprint**
**Action 3:** Name: `WBP_QuickhackMenu`
**Action 4:** Double-click to open → go to **Designer** tab

## Build the Layout

**Action 5:** You start with a Canvas Panel root

**Action 6:** From Palette (left), drag **Border** into Canvas Panel → name it `MenuBG`
**Action 7:** Select MenuBG → Details panel:
- Anchor: pick **Right-Center** (click the anchor icon → pick right-middle)
- Position X: **-20**
- Position Y: **-180**
- Size X: **300**
- Size Y: **360**
- Brush → Color: click → **R=0.04, G=0.05, B=0.1, A=0.92**
- Padding: **16** all sides

**Action 8:** Inside MenuBG, drag a **Vertical Box**

**Now add children INSIDE the Vertical Box, in this order:**

**Action 9:** Drag **Text Block** → name: `TargetNameText`
- Text: `TARGET`
- Font Size: `20`
- Color: White
- ✅ Check **Is Variable** in Details

**Action 10:** Drag **Spacer** → Size Height: `8`

**Action 11:** Drag **Image** → name: `Divider`
- Size Override: check ✅ → 270 × 1
- Tint: R=0, G=0.94, B=1.0, A=0.4

**Action 12:** Drag **Spacer** → Height: `12`

**Action 13:** Drag **Text Block** → name: `StatusText`
- Text: `STATUS: ACTIVE`
- Font Size: `12`
- Color: R=1, G=0.3, B=0.3
- ✅ Is Variable

**Action 14:** Drag **Spacer** → Height: `16`

**Action 15:** Drag **Border** → name: `ActionRowBG`
- Brush Color: R=0, G=0.94, B=1.0, A=0.12
- Padding: `10`

**Action 16:** Inside ActionRowBG, drag a **Horizontal Box**

**Action 17:** Inside Horizontal Box:
- Drag **Text Block** → name: `ActionNameText` → Text: `DESTROY` → Size: 16 → Color: White → ✅ Is Variable
- Drag **Spacer** → Width: `10`  
- Drag **Text Block** → name: `ActionDescText` → Text: `Overload turret` → Size: 11 → Color: R=0.36, G=0.54, B=0.6 → ✅ Is Variable
- Drag **Spacer** → Width: `10`
- Drag **Text Block** → name: `RAMCostText` → Text: `4 RAM` → Size: 14 → Color: R=0, G=0.94, B=1 → ✅ Is Variable

**Action 18:** Back in the main Vertical Box (click it in hierarchy):
- Drag **Spacer** → Height: `16`

**Action 19:** Drag **Text Block** → name: `RAMDisplayText`
- Text: `RAM  10 / 10`
- Font Size: `14`
- Color: R=0, G=0.94, B=1
- ✅ Is Variable

**Action 20:** Drag **Spacer** → Height: `12`

**Action 21:** Drag **Text Block** → name: `ControlsHint`
- Text: `[F] Execute    [ESC] Close`
- Font Size: `11`
- Color: R=0.25, G=0.33, B=0.4

## Add Variables (Graph tab)

**Action 22:** Switch to **Graph** tab
**Action 23:** **+ Variable** → `TargetActor` → type: **Actor** (Object Reference)
**Action 24:** **+ Variable** → `CurrentHackOption` → type: **S_HackOption**
**Action 25:** **+ Variable** → `CurrentPlayerRAM` → type: **Integer** → default: 10

## Add Event Dispatcher

**Action 26:** Left panel → **+ Event Dispatcher** → name: `OnHackExecuted`
**Action 27:** Click `OnHackExecuted` → Details → Inputs → click **+**
**Action 28:** Add: `RAMCost` → type: **Integer**

## Custom Event: OpenMenu

**Action 29:** Right-click in graph → search `Add Custom Event` → name: `OpenMenu`
**Action 30:** Select the event → Details → Inputs → click **+** three times:
- `Target` → **Actor** (Object Reference)
- `HackOpt` → **S_HackOption**
- `PlayerRAM` → **Integer**

**Action 31:** Right-click → `Set TargetActor`
**Action 32:** Connect: `OpenMenu` **▶** → `Set TargetActor` **▶**
**Action 33:** Connect: `Target` **pin** → `Set TargetActor` **value pin**

**Action 34:** Right-click → `Set CurrentHackOption`
**Action 35:** Connect: `Set TargetActor` **▶** → `Set CurrentHackOption` **▶**
**Action 36:** Connect: `HackOpt` **pin** → `Set CurrentHackOption` **value pin**

**Action 37:** Right-click → `Set CurrentPlayerRAM`
**Action 38:** Connect: `Set CurrentHackOption` **▶** → `Set CurrentPlayerRAM` **▶**
**Action 39:** Connect: `PlayerRAM` **pin** → `Set CurrentPlayerRAM` **value pin**

**Action 40:** Drag off `HackOpt` pin → search `Break S_HackOption`
**Action 41:** Right-click → `Set Text (TargetNameText)` (search "Set Text" then pick TargetNameText)

Actually this is getting complicated with interface calls. Let me simplify:

**Action 41:** Right-click → search `Set Text` → pick the one for `ActionNameText`
**Action 42:** Connect: `Set CurrentPlayerRAM` **▶** → `Set Text ActionNameText` **▶**
**Action 43:** Connect: `Break S_HackOption` → **HackName** → `Set Text` **In Text pin**

**Action 44:** Right-click → `Set Text` for `ActionDescText`
**Action 45:** Connect: previous **▶** → this **▶**
**Action 46:** Connect: `Break S_HackOption` → **Description** → In Text pin

**Action 47:** Right-click → `Set Text` for `RAMCostText`
**Action 48:** Connect: previous **▶** → this **▶**
**Action 49:** Right-click → search `Format Text`
**Action 50:** In Format: type `{0} RAM`
**Action 51:** Connect: `Break S_HackOption` → **RAMCost** → Format Text `{0}` pin
**Action 52:** Connect: Format Text **Result** → Set Text **In Text pin**

**Action 53:** Right-click → `Set Text` for `RAMDisplayText`
**Action 54:** Connect: previous **▶** → this **▶**
**Action 55:** Right-click → `Format Text` → format: `RAM  {0} / {1}`
**Action 56:** Connect: `PlayerRAM` input → `{0}` pin
**Action 57:** Type `10` in `{1}` pin (or connect MaxRAM if you have it)
**Action 58:** Connect: Format Text result → Set Text In Text pin

**Action 59:** Right-click → `Set Visibility` (for Self)
**Action 60:** Connect: previous **▶** → `Set Visibility` **▶**
**Action 61:** Set In Visibility to: **Self Hit Test Invisible**

```
[OpenMenu]──▶──[Set TargetActor]──▶──[Set CurrentHackOption]──▶──[Set CurrentPlayerRAM]──▶──[Set ActionNameText]──▶──[Set ActionDescText]──▶──[Set RAMCostText "{0} RAM"]──▶──[Set RAMDisplayText]──▶──[Set Visibility: Visible]
```

## Custom Event: ConfirmHack

**Action 62:** Right-click → `Add Custom Event` → name: `ConfirmHack`

**Action 63:** Right-click → `Branch`
**Action 64:** Connect: `ConfirmHack` **▶** → `Branch` **▶**
**Action 65:** Drag `CurrentPlayerRAM` → Get
**Action 66:** Drag `CurrentHackOption` → Get → drag off → `Break S_HackOption` → get **RAMCost**
**Action 67:** Right-click → `Integer >= Integer` (Greater Equal)
**Action 68:** Connect: `CurrentPlayerRAM` → A pin, `RAMCost` → B pin
**Action 69:** Connect: Greater Equal output → Branch **Condition**

**Action 70:** From Branch **True ▶**:
**Action 71:** Drag `TargetActor` → Get
**Action 72:** Drag off TargetActor → search `Execute Hack (Message)` — pick the **(Message)** version
**Action 73:** Connect: Branch **True ▶** → `Execute Hack` **▶**
**Action 74:** Connect: Break S_HackOption **HackType** → Execute Hack **HackType pin**

**Action 75:** Drag `OnHackExecuted` from left panel (Event Dispatchers) → select **Call**
**Action 76:** Connect: `Execute Hack` **▶** → `Call OnHackExecuted` **▶**
**Action 77:** Connect: Break S_HackOption **RAMCost** → OnHackExecuted **RAMCost pin**

**Action 78:** Right-click → `Add Custom Event` → name: `CloseMenu`
... actually let's create CloseMenu first:

## Custom Event: CloseMenu

**Action 78:** Right-click → `Add Custom Event` → name: `CloseMenu`
**Action 79:** Right-click → `Set Visibility`
**Action 80:** Connect: `CloseMenu` **▶** → `Set Visibility` **▶**
**Action 81:** Set In Visibility to: **Collapsed**

Now back in ConfirmHack, after Call OnHackExecuted:
**Action 82:** Right-click → search `CloseMenu` (your custom event) → place it as a function call
**Action 83:** Connect: `Call OnHackExecuted` **▶** → `CloseMenu` **▶**

Branch **False** (not enough RAM):
**Action 84:** Right-click → `Print String`
**Action 85:** Connect: Branch **False ▶** → `Print String` **▶**
**Action 86:** String: `NOT ENOUGH RAM!`

```
[ConfirmHack]──▶──[Branch: PlayerRAM >= RAMCost?]
                        │
                        True──▶──[Execute Hack (Message) on TargetActor]──▶──[Call OnHackExecuted]──▶──[CloseMenu]
                        │
                        False──▶──[Print "NOT ENOUGH RAM!"]
```

**Action 87:** Compile ✅ → Save

---

# MAIN HUD

## Create Widget

**Action 1:** Content Browser → `Content/Netrunner/UI/` → Widget Blueprint → name: `WBP_MainHUD`

## Designer Layout

**Action 2:** In Canvas Panel root, add:

**Action 3:** Drag **Text Block** → name: `CrosshairDot`
- Anchor: **Center**
- Alignment: 0.5, 0.5
- Text: `+`
- Font Size: `24`
- Color: R=0, G=0.94, B=1, A=0.6

**Action 4:** Drag **Text Block** → name: `RAMText`
- Anchor: **Top-Right**
- Position: X=-150, Y=20
- Text: `RAM: 10 / 10`
- Font Size: `16`
- Color: R=0, G=0.94, B=1
- ✅ Is Variable

**Action 5:** Drag **Text Block** → name: `PromptText`
- Anchor: **Bottom-Center**
- Position: X=0, Y=-80
- Alignment: 0.5, 0.5
- Text: `[F] QUICKHACK`
- Font Size: `14`
- Color: R=0, G=0.94, B=1
- Visibility: **Collapsed**
- ✅ Is Variable

**Action 6:** From Palette search `WBP_QuickhackMenu` → drag it into Canvas Panel → name: `QuickhackMenu`
- Anchor: **Full stretch** (top-left anchor icon)
- Visibility: **Collapsed**
- ✅ Is Variable

**Action 7:** Save ✅

---

# WIRE EVERYTHING IN CHARACTER

Open `BP_FirstPersonCharacter` → **EventGraph**

## Add HUD Variable

**Action 1:** **+ Variable** → `MainHUDRef` → type: **WBP_MainHUD** (Object Reference)

## BeginPlay — Create HUD

**Action 2:** Find or create `Event BeginPlay`

**Action 3:** Right-click → search `Create Widget`
**Action 4:** Connect: `Event BeginPlay` **▶** → `Create Widget` **▶**
**Action 5:** On Create Widget → Class dropdown → select **WBP_MainHUD**
**Action 6:** Right-click the **Return Value** blue pin → **Promote to Variable** (auto-names MainHUDRef)

**Action 7:** Drag `MainHUDRef` from VARIABLES → **Get**
**Action 8:** Right-click → `Add to Viewport`
**Action 9:** Connect: `Set MainHUDRef` **▶** → `Add to Viewport` **▶**
**Action 10:** Connect: `MainHUDRef` Get → `Add to Viewport` **Target**

**Action 11:** Right-click → `Set Timer by Function Name`
**Action 12:** Connect: `Add to Viewport` **▶** → `Set Timer` **▶**
**Action 13:** Function Name: `RegenerateRAM`
**Action 14:** Time: `2.0`
**Action 15:** Looping: ✅

## Bind Event Dispatcher

**Action 16:** Drag `MainHUDRef` → Get
**Action 17:** Drag off → search `QuickhackMenu` → Get (gets the widget inside HUD)
**Action 18:** Drag off QuickhackMenu → search `Bind Event to OnHackExecuted`
**Action 19:** Connect: `Set Timer` **▶** → `Bind Event` **▶**
**Action 20:** On the Bind node → click the **red square next to Event** → select **Create a matching event**
**Action 21:** A new red event node appears: `OnHackExecuted_Event` with `RAMCost` input

**Action 22:** Right-click → `Set CurrentRAM`
**Action 23:** Connect: `OnHackExecuted_Event` **▶** → `Set CurrentRAM` **▶**
**Action 24:** Drag `CurrentRAM` → Get
**Action 25:** Right-click → `Integer - Integer` (Subtract)
**Action 26:** Connect: `CurrentRAM` → Subtract A pin
**Action 27:** Connect: `RAMCost` (from event) → Subtract B pin
**Action 28:** Connect: Subtract result → `Set CurrentRAM` value pin

**Action 29:** Right-click → `Set bMenuOpen`
**Action 30:** Connect: `Set CurrentRAM` **▶** → `Set bMenuOpen` **▶**
**Action 31:** Leave **UNCHECKED** ☐ (menu closes after hack)

```
[Event BeginPlay]──▶──[Create Widget: WBP_MainHUD]──▶──[Add to Viewport]──▶──[Set Timer "RegenerateRAM"]──▶──[Bind OnHackExecuted]

[OnHackExecuted_Event (RAMCost)]──▶──[Set CurrentRAM = CurrentRAM - RAMCost]──▶──[Set bMenuOpen ☐]
```

## F Key — Open Menu or Confirm

**Action 32:** Right-click → search `F` → pick **Keyboard Events → F → Pressed**

**Action 33:** Right-click → `Branch`
**Action 34:** Connect: `F Pressed` **▶** → `Branch` **▶**
**Action 35:** Drag `bMenuOpen` → Get → connect to **Condition**

**True (menu is open → confirm hack):**
**Action 36:** Drag `MainHUDRef` → Get
**Action 37:** Drag off → get `QuickhackMenu`
**Action 38:** Drag off QuickhackMenu → search `ConfirmHack` (your custom event)
**Action 39:** Connect: Branch **True ▶** → `ConfirmHack` **▶**

**False (menu not open → try to open it):**
**Action 40:** Right-click → `Branch` (another one)
**Action 41:** Connect: first Branch **False ▶** → second `Branch` **▶**
**Action 42:** Drag `CurrentTarget` → Get → right-click → `IsValid`
**Action 43:** Connect: `IsValid` output → second Branch **Condition**

**Action 44:** From second Branch **True ▶**:
**Action 45:** Drag `CurrentTarget` → Get
**Action 46:** Drag off → search `Get Hack Options (Message)` — pick **(Message)** version
**Action 47:** This returns S_HackOption

**Action 48:** Drag `MainHUDRef` → Get → drag off → get `QuickhackMenu`
**Action 49:** Drag off QuickhackMenu → search `OpenMenu` (your custom event)
**Action 50:** Connect: second Branch **True ▶** → `OpenMenu` **▶**
**Action 51:** Connect: `CurrentTarget` → `OpenMenu` **Target pin**
**Action 52:** Connect: `Get Hack Options` return → `OpenMenu` **HackOpt pin**
**Action 53:** Drag `CurrentRAM` → Get → connect to `OpenMenu` **PlayerRAM pin**

**Action 54:** Right-click → `Set bMenuOpen`
**Action 55:** Connect: `OpenMenu` **▶** → `Set bMenuOpen` **▶**
**Action 56:** **Check ✅** (menu is now open)

```
[F Pressed]──▶──[Branch: bMenuOpen?]
                     │
                     True──▶──[QuickhackMenu → ConfirmHack]
                     │
                     False──▶──[Branch: CurrentTarget IsValid?]
                                    │
                                    True──▶──[GetHackOptions on CurrentTarget]──▶──[QuickhackMenu → OpenMenu]──▶──[Set bMenuOpen ✅]
                                    │
                                    False── (nothing)
```

## Escape Key — Close Menu

**Action 57:** Right-click → search `Escape` → **Keyboard Events → Escape → Pressed**

**Action 58:** Right-click → `Branch`
**Action 59:** Connect: `Escape Pressed` **▶** → `Branch` **▶**
**Action 60:** Drag `bMenuOpen` → Get → connect to Condition

**Action 61:** Drag `MainHUDRef` → Get → get `QuickhackMenu` → drag off → `CloseMenu`
**Action 62:** Connect: Branch **True ▶** → `CloseMenu` **▶**

**Action 63:** Right-click → `Set bMenuOpen`
**Action 64:** Connect: `CloseMenu` **▶** → `Set bMenuOpen` **▶**
**Action 65:** Leave **UNCHECKED** ☐

## Show/Hide Prompt

Go to your **Line Trace** section (where you Set CurrentTarget).

After `Set CurrentTarget = Hit Actor` (the valid target path):
**Action 66:** Drag `MainHUDRef` → Get → drag off → get `PromptText`
**Action 67:** Right-click → `Set Visibility`
**Action 68:** Connect after Set CurrentTarget **▶** → `Set Visibility` **▶**
**Action 69:** Connect: PromptText → Target
**Action 70:** Set In Visibility: **Self Hit Test Invisible** (= visible)

After each `Set CurrentTarget = None` path:
**Action 71:** Same thing but set Visibility to **Collapsed** (= hidden)

## RegenerateRAM Function

**Action 72:** Left panel → **+ Function** → name: `RegenerateRAM`

**Action 73:** Right-click → `Branch`
**Action 74:** Connect: `RegenerateRAM` entry **▶** → `Branch` **▶**
**Action 75:** Drag `CurrentRAM` → Get
**Action 76:** Drag `MaxRAM` → Get
**Action 77:** Right-click → `Integer < Integer` (Less Than)
**Action 78:** Connect: CurrentRAM → A, MaxRAM → B
**Action 79:** Connect: Less Than output → Branch Condition

**Action 80:** From True:
**Action 81:** Right-click → `Set CurrentRAM`
**Action 82:** Connect: Branch **True ▶** → `Set CurrentRAM` **▶**
**Action 83:** Right-click → `Integer + Integer` (Add)
**Action 84:** Connect: CurrentRAM Get → Add A pin
**Action 85:** Set Add B pin to `1`
**Action 86:** Connect: Add result → Set CurrentRAM value

```
[RegenerateRAM]──▶──[Branch: CurrentRAM < MaxRAM?]
                          │
                          True──▶──[Set CurrentRAM = CurrentRAM + 1]
                          │
                          False── (nothing)
```

## Final Step

**Action 87:** Compile ✅
**Action 88:** Save All (Ctrl+Shift+S)
**Action 89:** Press Play and test everything!

---

# TEST CHECKLIST

- [ ] Look at turret → "[F] QUICKHACK" appears
- [ ] Press F → menu opens with "DESTROY 4 RAM"
- [ ] Press F → turret light goes dark + stops rotating
- [ ] Look at door → press F → menu opens "UNLOCK 2 RAM"
- [ ] Press F → door slides + light turns green
- [ ] Look at terminal → press F → menu opens "EXTRACT DATA 3 RAM"
- [ ] Press F → "Extracting..." prints → after 4s → "DATA EXTRACTED!" + green light
- [ ] RAM goes down after each hack
- [ ] Escape closes menu
- [ ] RAM regenerates over time

# 🎉 DONE!
