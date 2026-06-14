# QuickHack System — Updated Blueprint Tutorial
## 3 Objects: Door (Unlock) · Data Terminal (Extract) · Turret (Destroy)

> ⚠️ **This replaces the hack types from the previous guide.** The menu now shows ONE action per object type instead of choosing from 3 hacks.

---

## Updated Game Flow

```
Player looks at object → Press F → QuickHack menu shows ONE option → Press F → Hack executes
```

```
┌──────────────────────────┐     ┌──────────────────────────┐     ┌──────────────────────────┐
│  🚪 LOCKED DOOR          │     │  💾 DATA TERMINAL        │     │  🔫 TURRET-07            │
│  ──────────────────────  │     │  ──────────────────────  │     │  ──────────────────────  │
│                          │     │                          │     │                          │
│  ▸ 🔓 UNLOCK      2 RAM │     │  ▸ 📥 EXTRACT     3 RAM │     │  ▸ 💥 DESTROY     4 RAM │
│                          │     │                          │     │                          │
│  RAM ██████░░░░  6/10    │     │  RAM ██████░░░░  6/10    │     │  RAM ██████░░░░  6/10    │
│  [F] Execute             │     │  [F] Execute             │     │  [F] Execute             │
└──────────────────────────┘     └──────────────────────────┘     └──────────────────────────┘
```

---

# WHAT CHANGED FROM THE PREVIOUS GUIDE

| Previous | Now |
|---|---|
| E_HackType: Hack, Overheat, Shock | E_HackType: **UnlockDoor, ExtractData, DestroyTurret** |
| 1 object (turret) with 3 hacks | **3 objects**, each with **1 hack** |
| QuickHack menu = selection from list | QuickHack menu = **confirm single action** |
| Complex menu navigation | **Simpler** — just press F to execute |

---

# PHASE 2 (UPDATED): ENUMS & STRUCTS

## Step 2.1 — E_HackType (Updated)
1. Open `E_HackType` (or create new if you haven't yet)
2. Entries:
   - `UnlockDoor` (Display Name: "Unlock Door")
   - `ExtractData` (Display Name: "Extract Data")
   - `DestroyTurret` (Display Name: "Destroy Turret")

## Step 2.2 — S_HackOption (Same as before)
No changes — still has HackName, HackType, RAMCost, Duration, Description.

---

# PHASE 4 (UPDATED): THREE HACKABLE OBJECTS

All three objects share the same `BPI_Hackable` interface from Phase 3 (no changes there).

---

## OBJECT 1: BP_LockedDoor 🚪

### Step 4A.1 — Create BP_LockedDoor
1. `Content/Netrunner/Blueprints/` → Right-click → **Blueprint Class** → Parent: **Actor**
2. Name: `BP_LockedDoor`
3. Open it → **Class Settings** → Interfaces → Add `BPI_Hackable`

### Step 4A.2 — Components
```
DefaultSceneRoot
├── Static Mesh "DoorFrame"
│     Mesh: Cube
│     Scale: (1.5, 0.1, 2.0)  ← tall flat rectangle = door shape
│     Material: Dark metal (from starter content or default)
│
├── Static Mesh "DoorPanel"
│     Mesh: Cube
│     Scale: (1.4, 0.08, 1.9)  ← slightly smaller, sits inside frame
│     Location: (0, 0, 0)
│     ✅ This is the part that will MOVE when unlocked
│
├── Point Light "DoorLight"
│     Color: Red (locked) → will change to Green (unlocked)
│     Intensity: 3000
│     Attenuation Radius: 150
│     Location: (0, 15, 150)  ← above the door
│
└── Box Collision "InteractionZone"
      Box Extent: (200, 200, 200)
      Collision Preset: OverlapAllDynamic
```

### Step 4A.3 — Variables
| Variable | Type | Default | Instance Editable |
|---|---|---|---|
| `DoorName` | Text | "LOCKED DOOR" | ✅ |
| `bIsUnlocked` | Boolean | false | No |
| `UnlockRAMCost` | Integer | 2 | ✅ |

### Step 4A.4 — Set Default HackOptions
Variable `HackOptions` (Array of S_HackOption) → add 1 entry:
- HackName: "UNLOCK"
- HackType: UnlockDoor
- RAMCost: 2
- Duration: 0
- Description: "Bypass electronic lock"

### Step 4A.5 — Implement Interface Functions

**GetObjectName:**
```
Return → DoorName
```

**GetHackOptions:**
```
Return → HackOptions
```

**IsHacked:**
```
Return → bIsUnlocked
```

**ExecuteHack:** ⭐
```
[ExecuteHack] (Input: HackType)
    │
    ▼
[Branch] → bIsUnlocked already?
    │
    ├── True → Return Success = false (already hacked)
    │
    └── False →
        [SET bIsUnlocked = true]
            │
            ▼
        [Set Light Color (DoorLight)] → Green (R=0.2, G=1.0, B=0.5)
            │
            ▼
        [Timeline: DoorOpenTimeline] ← we'll create this
            │
            Update → [Set Relative Location (DoorPanel)]
                      Lerp Y from 0 to 150 (slides door sideways)
            │
            Finished → [Print String] "Door Unlocked!"
            │
            ▼
        Return Success = true
```

### Step 4A.6 — Create the Door Open Timeline
1. In the Event Graph, right-click → search **"Add Timeline"** → name it `DoorOpenTimeline`
2. Double-click the Timeline node to open it
3. Click **+ Float Track** → name it `DoorAlpha`
4. Add 2 keyframes:
   - Time: **0.0**, Value: **0.0** (Right-click in the graph → Add Key)
   - Time: **1.0**, Value: **1.0**
5. Go back to Event Graph
6. From the Timeline's **DoorAlpha** output pin:

```
[DoorOpenTimeline]
    │
    Update pin → 
        [Lerp (Vector)] 
            A: (0, 0, 0)    ← door closed position
            B: (0, 150, 0)  ← door open position (slid to the side)
            Alpha: DoorAlpha output
                │
                ▼
            [Set Relative Location (DoorPanel)] ← use the Lerp result
```

**How to build the Lerp**:
1. Right-click → search **"Lerp (Vector)"**
2. Set A to (0, 0, 0)
3. Set B to (0, 150, 0) — this slides the door 150 units on Y axis
4. Connect `DoorAlpha` from Timeline → `Alpha` on the Lerp
5. Drag `DoorPanel` from Components → Get → connect to **Set Relative Location** target
6. Connect Lerp result → New Location

---

## OBJECT 2: BP_DataTerminal 💾

### Step 4B.1 — Create BP_DataTerminal
1. Blueprint Class → Parent: Actor → Name: `BP_DataTerminal`
2. Add Interface: `BPI_Hackable`

### Step 4B.2 — Components
```
DefaultSceneRoot
├── Static Mesh "TerminalBase"
│     Mesh: Cube
│     Scale: (0.4, 0.4, 0.8)  ← tall box = computer terminal
│
├── Static Mesh "TerminalScreen"
│     Mesh: Plane (rotated to face forward)
│     Scale: (0.3, 0.3, 0.3)
│     Location: (22, 0, 50)
│     Rotation: (0, 90, 0)  ← facing outward
│     Material: Emissive screen material (or just bright color)
│
├── Point Light "ScreenGlow"
│     Color: Amber/Gold (R=1.0, G=0.7, B=0.0)
│     Intensity: 2000
│     Attenuation Radius: 100
│     Location: (25, 0, 50)
│
└── Widget Component "ProgressWidget"
      Widget Class: (we'll create WBP_ExtractProgress)
      Draw Size: (200, 30)
      Space: Screen
      Visibility: Hidden (shown during extraction)
      Location: (0, 0, 100)  ← floating above terminal
```

### Step 4B.3 — Variables
| Variable | Type | Default |
|---|---|---|
| `TerminalName` | Text | "DATA TERMINAL" |
| `bIsExtracted` | Boolean | false |
| `bIsExtracting` | Boolean | false |
| `ExtractRAMCost` | Integer | 3 |
| `ExtractDuration` | Float | 4.0 |
| `ExtractProgress` | Float | 0.0 |

### Step 4B.4 — HackOptions Default
1 entry:
- HackName: "EXTRACT DATA"
- HackType: ExtractData
- RAMCost: 3
- Duration: 4.0
- Description: "Download classified intel"

### Step 4B.5 — Create WBP_ExtractProgress (Simple Progress Widget)
1. Create Widget Blueprint: `WBP_ExtractProgress`
2. Designer:
```
Vertical Box
├── Text Block "StatusText"
│     Text: "EXTRACTING..."
│     Font Size: 12
│     Color: Amber
│     Justification: Center
│
└── Progress Bar "ExtractBar"
      Size: 200 x 8
      Fill Color: Amber (R=1.0, G=0.7, B=0.0)
      Background Color: (R=0.1, G=0.1, B=0.1)
      Percent: 0.0
      ✅ Is Variable
```

3. Graph — add a function `SetProgress`:
   - Input: `Percent` (Float)
```
[SetProgress]
    └→ [Set Percent (ExtractBar)] ← Percent input
```

### Step 4B.6 — ExecuteHack for Data Terminal
```
[ExecuteHack]
    │
    ▼
[Branch] → bIsExtracted OR bIsExtracting?
    │
    ├── True → Return false (already done/in progress)
    │
    └── False →
        [SET bIsExtracting = true]
            │
            ▼
        [Set Visibility (ProgressWidget)] → Visible
            │
            ▼
        [SET ExtractProgress = 0.0]
            │
            ▼
        [Set Timer by Function Name] → "ExtractTick"
            Time: 0.1 (ticks 10 times per second for smooth progress)
            Looping: ✅
            │
            ▼
        Return Success = true
```

### Step 4B.7 — ExtractTick Function
```
[ExtractTick]
    │
    ▼
[SET ExtractProgress] = ExtractProgress + (0.1 / ExtractDuration)
    │  (each tick adds 1/40th of progress if duration is 4.0s and tick is 0.1s)
    │
    ▼
[Get ProgressWidget → Get Widget → Cast to WBP_ExtractProgress]
    → [Call SetProgress] with ExtractProgress
    │
    ▼
[Branch] → ExtractProgress >= 1.0
    │
    ├── True →
    │   [Clear Timer by Function Name] → "ExtractTick"
    │       │
    │       ▼
    │   [SET bIsExtracted = true]
    │   [SET bIsExtracting = false]
    │       │
    │       ▼
    │   [Set Light Color (ScreenGlow)] → Green
    │       │
    │       ▼
    │   [Set Visibility (ProgressWidget)] → Hidden
    │       │
    │       ▼
    │   [Print String] "DATA EXTRACTED SUCCESSFULLY"
    │
    └── False → (nothing — wait for next tick)
```

---

## OBJECT 3: BP_Turret 🔫 (Simplified — Destroy Only)

### Step 4C.1 — Create BP_Turret
Same as before but simpler — only ONE hack action.

### Step 4C.2 — Components
```
DefaultSceneRoot
├── Static Mesh "TurretBase"
│     Mesh: Cylinder
│     Scale: (0.5, 0.5, 0.2)
│
├── Static Mesh "TurretGun"
│     Mesh: Cube
│     Scale: (0.1, 0.1, 0.5)
│     Location: (0, 0, 30)
│     (this rotates when turret is active)
│
├── Point Light "TurretLight"
│     Color: Red
│     Intensity: 5000
│     Attenuation Radius: 200
│
└── Niagara System "ExplosionVFX" (optional)
      Auto Activate: false
      (use a default explosion or fire effect from starter content)
```

### Step 4C.3 — Variables
| Variable | Type | Default |
|---|---|---|
| `TurretName` | Text | "TURRET-07" |
| `bIsDestroyed` | Boolean | false |
| `DestroyRAMCost` | Integer | 4 |

### Step 4C.4 — HackOptions Default
1 entry:
- HackName: "DESTROY"
- HackType: DestroyTurret
- RAMCost: 4
- Duration: 0
- Description: "Overload and destroy turret"

### Step 4C.5 — ExecuteHack for Turret
```
[ExecuteHack]
    │
    ▼
[Branch] → bIsDestroyed?
    │
    ├── True → Return false
    │
    └── False →
        [SET bIsDestroyed = true]
            │
            ▼
        [Set Light Color (TurretLight)] → Dark (R=0.1, G=0, B=0)
            │
            ▼
        [Set Light Intensity (TurretLight)] → 500 (dim)
            │
            ▼
        — OPTION A: Simple visual —
        [Set Material (TurretBase)] → dark/burnt material
        [Set Material (TurretGun)] → dark/burnt material
            │
            ▼
        — OPTION B: Spawn explosion particle —
        [Activate (ExplosionVFX)]   ← if you added a Niagara component
            │
            ▼
        — OPTION C: Screen shake for impact feel —
        [Get Player Camera Manager] → [Start Camera Shake]
            │
            ▼
        [Print String] "TURRET DESTROYED"
            │
            ▼
        Return Success = true
```

### Step 4C.6 — Turret Rotation (Event Tick)
Same as before but checks `bIsDestroyed`:
```
[Event Tick]
    → [Branch] → NOT bIsDestroyed
        ├── True → [Add Local Rotation (TurretGun)] Yaw: 0.5
        └── False → (nothing — turret is dead)
```

---

# UPDATED QUICKHACK MENU (Simpler)

Since each object only has **1 hack action**, the menu is now more of a **confirmation panel** rather than a selection list.

## Updated WBP_QuickhackMenu Layout
```
┌──────────────────────────┐
│  TURRET-07               │
│  ─────────────────────── │
│  STATUS: ACTIVE           │
│                          │
│  ▸ 💥 DESTROY     4 RAM │ ← single action, auto-selected
│                          │
│  "Overload and destroy   │
│   turret"                │
│                          │
│  ─────────────────────── │
│  RAM ██████░░░░  6/10    │
│  ─────────────────────── │
│  [F] Execute  [ESC] Close│
└──────────────────────────┘
```

## Simplified Menu Logic
Since there's only 1 option, you don't need navigation (scroll up/down). The flow becomes:

```
Look at object → Press F → Menu opens with single action → Press F again → Execute
```

In the `OpenMenu` event, `SelectedIndex` is always **0** since there's only one option.

The `NavigateUp` / `NavigateDown` events can be **removed** or kept for future expansion.

The `ConfirmSelection` logic stays the same — it just always executes index 0.

---

# QUICK REFERENCE: ALL 3 OBJECTS SIDE BY SIDE

| | Door 🚪 | Data Terminal 💾 | Turret 🔫 |
|---|---|---|---|
| **Blueprint** | BP_LockedDoor | BP_DataTerminal | BP_Turret |
| **Hack Action** | Unlock | Extract Data | Destroy |
| **RAM Cost** | 2 | 3 | 4 |
| **Duration** | Instant (1s anim) | 4 seconds | Instant |
| **Visual When Active** | Red light | Amber glow | Red light + rotating |
| **Visual When Hacked** | Green light + door opens | Green glow + progress done | Dark light + exploded |
| **Key Mechanic** | Timeline animation | Progress bar over time | Instant destruction + VFX |
| **Difficulty** | 🟡 Medium (Timeline) | 🟡 Medium (Timer + Progress) | 🟢 Easy (instant) |

---

# LEVEL LAYOUT SUGGESTION

Place the objects to create a simple mission flow:

```
[PLAYER START]
    │
    ▼
[ROOM 1] — Turret guarding the path
    │         → Player must DESTROY turret to pass safely
    │
    ▼
[ROOM 2] — Locked door blocking progress
    │         → Player must UNLOCK door to continue
    │
    ▼
[ROOM 3] — Data terminal with the objective
              → Player must EXTRACT DATA to complete the mission
              
[MISSION COMPLETE UI] — "All data extracted. Mission successful."
```

This gives your thesis a clear **narrative flow** showing all 3 hack types in action.

> [!TIP]
> **For your thesis portfolio**: This linear flow is perfect for a **video walkthrough**. Record the player going through all 3 rooms, using each hack type. It tells a clear story: obstacle → solution → reward.
