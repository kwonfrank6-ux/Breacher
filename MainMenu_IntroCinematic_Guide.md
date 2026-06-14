# NETRUNNER — Main Menu & Intro Cinematic
## Looping video background + Skippable intro before gameplay
## Every action numbered. No skipping. No confusion.

> 📁 Prerequisites: You have your video files ready (.mp4 format, H.264 codec)
> - `MainMenu_Loop.mp4` — your looping matrix/data stream background
> - `Intro_Cinematic.mp4` — your AI creation graphic sequence
> 📍 This guide creates everything from scratch

---

# PHASE 1 — Import Videos Into UE5

## Step 1: Create Folder Structure

**Action 1:** In Content Browser → right-click `Content/Netrunner/` → **New Folder** → name: `Media`
**Action 2:** Inside `Content/Netrunner/Media/` → **New Folder** → name: `Videos`

## Step 2: Import Video Files

**Action 3:** Open a Windows Explorer window → navigate to where your `.mp4` files are
**Action 4:** Drag `MainMenu_Loop.mp4` into `Content/Netrunner/Media/Videos/` in Content Browser
**Action 5:** Drag `Intro_Cinematic.mp4` into the same folder

> ⚠️ IMPORTANT: Videos MUST be `.mp4` with **H.264** codec. If UE5 won't import, re-encode with HandBrake or FFmpeg using H.264.

## Step 3: Create File Media Sources

**Action 6:** In `Content/Netrunner/Media/` → right-click → **Media** → **File Media Source** → name: `FMS_MainMenuLoop`
**Action 7:** Double-click `FMS_MainMenuLoop` to open → in Details panel → **File Path** → click **...** browse button → navigate to your imported `MainMenu_Loop.mp4`

> 💡 Alternative: Instead of File Media Source, you can skip to Step 4 and just point the Media Player directly at the file. But File Media Sources give you more control.

**Action 8:** Same thing: right-click → **Media** → **File Media Source** → name: `FMS_IntroCinematic`
**Action 9:** Open it → set File Path to your `Intro_Cinematic.mp4`

## Step 4: Create Media Players

**Action 10:** In `Content/Netrunner/Media/` → right-click → **Media** → **Media Player**
**Action 11:** A popup asks "Create Media Texture?" → **Check ✅ Yes** → name the Media Player: `MP_MainMenuLoop`
**Action 12:** This auto-creates `MP_MainMenuLoop_Video` (a Media Texture) — don't rename it

**Action 13:** Same thing: right-click → **Media** → **Media Player** → ✅ create texture → name: `MP_IntroCinematic`
**Action 14:** Auto-creates `MP_IntroCinematic_Video` texture

> You should now have in `Content/Netrunner/Media/`:
> - `FMS_MainMenuLoop` (File Media Source)
> - `FMS_IntroCinematic` (File Media Source)
> - `MP_MainMenuLoop` (Media Player)
> - `MP_MainMenuLoop_Video` (Media Texture — auto-generated)
> - `MP_IntroCinematic` (Media Player)
> - `MP_IntroCinematic_Video` (Media Texture — auto-generated)

## Step 5: Configure Media Players

**Action 15:** Double-click `MP_MainMenuLoop` to open
**Action 16:** In Details panel (right side):
- **Loop**: ✅ **Check this!** (CRITICAL — makes the menu video loop)
- Play on Open: ✅

**Action 17:** Double-click `MP_IntroCinematic` to open
**Action 18:** In Details panel:
- **Loop**: ☐ **UNCHECK** (intro plays once)
- Play on Open: ✅

---

# PHASE 2 — Create Materials for Video Display

## Step 6: Main Menu Video Material

**Action 19:** In `Content/Netrunner/Media/` → right-click → **Material** → name: `M_MainMenuVideo`
**Action 20:** Double-click to open the Material Editor

**Action 21:** In Details panel (left side):
- Material Domain: **User Interface**
- Blend Mode: **Translucent**

**Action 22:** Right-click in the graph → search `Texture Sample Parameter2D` → place it
**Action 23:** Select the texture node → Details → **Param Name**: `VideoTexture`
**Action 24:** In the **Texture** dropdown → select `MP_MainMenuLoop_Video`

> ⚠️ You need to change the Sampler Type! Select the Texture Sample node → Details → **Sampler Type**: change to **External**

**Action 25:** Connect: Texture Sample **RGB** → **Final Color**
**Action 26:** Connect: Texture Sample **A (Alpha)** → **Opacity**
**Action 27:** Click **Apply** → **Save**

## Step 7: Intro Video Material (same process)

**Action 28:** Right-click → **Material** → name: `M_IntroVideo`
**Action 29:** Same steps: Material Domain = **User Interface**, Blend Mode = **Translucent**
**Action 30:** Add `Texture Sample Parameter2D` → set to `MP_IntroCinematic_Video` → Sampler Type: **External**
**Action 31:** Connect RGB → Final Color, A → Opacity
**Action 32:** Apply → Save

---

# PHASE 3 — Main Menu Level & Widget

## Step 8: Create the Main Menu Level

**Action 33:** File → **New Level** → pick **Empty Level**
**Action 34:** File → **Save Current Level As** → save in `Content/Netrunner/Maps/` → name: `L_MainMenu`

## Step 9: Create Main Menu Widget Blueprint

**Action 35:** Content Browser → `Content/Netrunner/UI/` → right-click → **User Interface** → **Widget Blueprint** → name: `WBP_MainMenu`
**Action 36:** Double-click to open → go to **Designer** tab

## Build the Main Menu Layout

**Action 37:** You start with a Canvas Panel root

### Video Background Layer

**Action 38:** From Palette (left), drag **Image** into Canvas Panel → name it `VideoBackground`
**Action 39:** Select VideoBackground → Details panel:
- Anchor: pick **Full Screen Stretch** (the icon that fills the entire box — bottom-right anchor preset)
- Offset Left/Top/Right/Bottom: all **0**
- This makes the video fill the entire screen

**Action 40:** In Details → Appearance → **Brush**:
- Image → click dropdown → search and select `M_MainMenuVideo` (your material)
- Image Size: 1920 × 1080
- Tint: White (leave default)

### Dark Overlay (for readability)

**Action 41:** Drag **Image** into Canvas Panel → name: `DarkOverlay`
**Action 42:** Anchor: **Full Screen Stretch**, Offsets: all 0
**Action 43:** Color and Opacity → set to **R=0, G=0, B=0, A=0.5** (50% dark overlay so text is readable)

### Game Title

**Action 44:** Drag **Text Block** into Canvas Panel → name: `TitleText`
**Action 45:** Settings:
- Anchor: **Center**
- Position X: **0**, Position Y: **-150**
- Alignment: **0.5, 0.5**
- Text: `NETRUNNER`
- Font Family: Use **Orbitron** if imported, or default **Roboto Bold**
- Font Size: **72**
- Color: **R=0, G=0.94, B=1** (your cyan)
- Justification: **Center**
- Shadow Offset: X=2, Y=2
- Shadow Color: R=0, G=0, B=0, A=0.8

### Subtitle

**Action 46:** Drag **Text Block** → name: `SubtitleText`
**Action 47:** Settings:
- Anchor: **Center**
- Position X: **0**, Y: **-80**
- Alignment: **0.5, 0.5**
- Text: `BREACH THE SYSTEM`
- Font Size: **18**
- Color: **R=0.36, G=0.54, B=0.6** (muted cyan)
- Letter Spacing: **800** (if available, or leave default)

### Play Button

**Action 48:** Drag **Button** into Canvas Panel → name: `PlayButton`
**Action 49:** Settings:
- Anchor: **Center**
- Position X: **0**, Y: **20**
- Alignment: **0.5, 0.5**
- Size: **260 × 50**
- **Style → Normal**: Background color **R=0, G=0.94, B=1, A=0.15**
- **Style → Hovered**: Background color **R=0, G=0.94, B=1, A=0.3**
- **Style → Pressed**: Background color **R=0, G=0.94, B=1, A=0.5**
- ✅ **Is Variable**

**Action 50:** Inside PlayButton, drag **Text Block** → name: `PlayButtonText`
- Text: `[ JACK IN ]`
- Font Size: **20**
- Color: **R=0, G=0.94, B=1**
- Justification: **Center**

### Quit Button

**Action 51:** Drag **Button** into Canvas Panel → name: `QuitButton`
**Action 52:** Settings:
- Anchor: **Center**
- Position X: **0**, Y: **90**
- Alignment: **0.5, 0.5**
- Size: **260 × 50**
- Same style colors as PlayButton
- ✅ **Is Variable**

**Action 53:** Inside QuitButton, drag **Text Block**
- Text: `[ DISCONNECT ]`
- Font Size: **20**
- Color: **R=0, G=0.94, B=1**

### Version/Info Text

**Action 54:** Drag **Text Block** → name: `VersionText`
- Anchor: **Bottom-Right**
- Position X: **-20**, Y: **-20**
- Text: `v0.1 // ALPHA BUILD`
- Font Size: **10**
- Color: **R=0.18, G=0.23, B=0.31** (muted)

---

## Step 10: Main Menu Widget — Graph (Logic)

**Action 55:** Switch to **Graph** tab

### Add Variables

**Action 56:** **+ Variable** → `MenuMediaPlayer` → type: **Media Player** (Object Reference)

### Event Construct (Widget loads)

**Action 57:** You should see `Event Construct` (or right-click → search `Event Construct`)

**Action 58:** Right-click → search `Open Source` → pick the one under **Media Player** category
**Action 59:** Connect: `Event Construct` **▶** → `Open Source` **▶**

**Action 60:** We need the Media Player reference. Drag `MenuMediaPlayer` from VARIABLES → **Get**

Wait — we need to set this variable first. Let's use a direct reference instead:

**Action 60 (corrected):** Right-click → search `Create Literal Media Player` ... actually, let's keep it simple:

**Action 60 (corrected):** Delete that. Instead:
- Right-click → search `Open Source`
- For the **Target** pin: right-click the Target pin → **Promote to Variable** → name it `MenuMediaPlayer`
- OR easier: drag off Target pin → search `Select Asset` → pick `MP_MainMenuLoop`

**SIMPLEST APPROACH:**

**Action 60:** Right-click in graph → search `Open Source`
**Action 61:** Connect: `Event Construct` **▶** → `Open Source` **▶**
**Action 62:** Click the **Target** pin dropdown (or drag off it) → type/select `MP_MainMenuLoop`
**Action 63:** Click the **Media Source** pin dropdown → select `FMS_MainMenuLoop`

> If you can't directly select the asset on the pin, here's the alternative:
> - Create a variable `MenuMediaPlayer` of type **Media Player** → Object Reference
> - Compile → set its Default Value to `MP_MainMenuLoop`
> - Drag it as **Get** and connect to **Target**

```
[Event Construct]──▶──[Open Source]
                          Target ← MP_MainMenuLoop
                          Media Source ← FMS_MainMenuLoop
```

### Play Button — On Clicked

**Action 64:** Select `PlayButton` in the Designer, then go to Graph tab
**Action 65:** In Details panel (with PlayButton selected) → scroll to **Events** → click **+** next to **On Clicked**
**Action 66:** This creates an `On Clicked (PlayButton)` event node

**Action 67:** Right-click → search `Open Level (by Name)`
**Action 68:** Connect: `On Clicked` **▶** → `Open Level` **▶**
**Action 69:** In **Level Name**: type the path to your gameplay level, e.g., `Netrunner/Maps/L_Gameplay` or whatever your gameplay map is called

> ⚠️ DON'T put this yet — we need to go through the Intro Cinematic first! We'll come back to change this to open the INTRO level instead.

**FOR NOW**, set Level Name to: `Netrunner/Maps/L_IntroCinematic` (we'll create this level next)

```
[On Clicked (PlayButton)]──▶──[Open Level: L_IntroCinematic]
```

### Quit Button — On Clicked

**Action 70:** Select `QuitButton` → Details → Events → **On Clicked** → click **+**
**Action 71:** Right-click → search `Quit Game`
**Action 72:** Connect: `On Clicked (QuitButton)` **▶** → `Quit Game` **▶**

```
[On Clicked (QuitButton)]──▶──[Quit Game]
```

### Event Destruct (cleanup)

**Action 73:** Right-click → search `Event Destruct`
**Action 74:** Right-click → search `Close` (under Media Player)
**Action 75:** Connect: `Event Destruct` **▶** → `Close` **▶**
**Action 76:** Connect your Media Player reference to **Target**

```
[Event Destruct]──▶──[Close Media Player]
```

**Action 77:** Compile ✅ → Save

---

# PHASE 4 — Main Menu Level Blueprint

## Step 11: Set Up the Main Menu Level

**Action 78:** Open `L_MainMenu` level (double-click in Content Browser → `Content/Netrunner/Maps/L_MainMenu`)

**Action 79:** Click **Blueprints** button (top toolbar) → **Open Level Blueprint**

### Level Blueprint — Begin Play

**Action 80:** You see `Event BeginPlay`

**Action 81:** Right-click → search `Create Widget`
**Action 82:** Connect: `Event BeginPlay` **▶** → `Create Widget` **▶**
**Action 83:** Class dropdown → select **WBP_MainMenu**

**Action 84:** Drag off **Return Value** → search `Add to Viewport`
**Action 85:** Connect: `Create Widget` **▶** → `Add to Viewport` **▶**

**Action 86:** Right-click → search `Get Player Controller`
**Action 87:** Drag off Player Controller → search `Set Show Mouse Cursor`
**Action 88:** Connect: `Add to Viewport` **▶** → `Set Show Mouse Cursor` **▶**
**Action 89:** Check **Show Mouse Cursor** ✅

**Action 90:** Drag off Player Controller → search `Set Input Mode UI Only`
**Action 91:** Connect: `Set Show Mouse Cursor` **▶** → `Set Input Mode UI Only` **▶**
**Action 92:** Connect: `Create Widget` **Return Value** → `Set Input Mode UI Only` **In Widget to Focus** pin

```
[Event BeginPlay]──▶──[Create Widget: WBP_MainMenu]──▶──[Add to Viewport]──▶──[Set Show Mouse Cursor ✅]──▶──[Set Input Mode UI Only]
                                                                                       ↑                              ↑
                                                                              [Get Player Controller]        Widget ← Create Widget Return
```

**Action 93:** Compile ✅ → Save

---

# PHASE 5 — Intro Cinematic Level (Skippable)

## Step 12: Create Intro Cinematic Level

**Action 94:** File → **New Level** → **Empty Level**
**Action 95:** Save As → `Content/Netrunner/Maps/` → name: `L_IntroCinematic`

## Step 13: Create Intro Cinematic Widget

**Action 96:** Content Browser → `Content/Netrunner/UI/` → Widget Blueprint → name: `WBP_IntroCinematic`
**Action 97:** Double-click to open → **Designer** tab

### Video Fullscreen

**Action 98:** Drag **Image** into Canvas Panel → name: `IntroVideoImage`
**Action 99:** Anchor: **Full Screen Stretch**, Offsets: all 0
**Action 100:** Brush → Image → select `M_IntroVideo` (the intro material you made)

### Skip Prompt

**Action 101:** Drag **Text Block** into Canvas Panel → name: `SkipText`
**Action 102:** Settings:
- Anchor: **Bottom-Right**
- Position X: **-30**, Y: **-40**
- Text: `PRESS [SPACE] OR [ENTER] TO SKIP ▸▸`
- Font Size: **14**
- Color: **R=0.5, G=0.6, B=0.7, A=0.7** (subtle, not distracting)
- ✅ **Is Variable**

### Optional: Skip Progress Bar (nice touch)

**Action 103:** Drag **Progress Bar** into Canvas Panel → name: `SkipProgressBar`
**Action 104:** Settings:
- Anchor: **Bottom-Center**
- Position X: **0**, Y: **-15**
- Alignment: **0.5, 0.5**
- Size: **400 × 3**
- Percent: **0.0**
- Fill Color: **R=0, G=0.94, B=1** (cyan)
- Background Color: **R=0.1, G=0.1, B=0.15, A=0.5**
- Visibility: **Collapsed** (we'll show it when video plays)
- ✅ **Is Variable**

---

## Step 14: Intro Cinematic Widget — Graph Logic

**Action 105:** Switch to **Graph** tab

### Variables

**Action 106:** **+ Variable** → `IntroMediaPlayer` → type: **Media Player** (Object Reference)
**Action 107:** Compile → set Default Value to `MP_IntroCinematic`
**Action 108:** **+ Variable** → `bVideoFinished` → type: **Boolean** → default: ☐

### Add Event Dispatcher

**Action 109:** Left panel → **+ Event Dispatcher** → name: `OnIntroComplete`

### Event Construct — Start the video

**Action 110:** In `Event Construct`:

**Action 111:** Right-click → `Open Source`
**Action 112:** Connect: `Event Construct` **▶** → `Open Source` **▶**
**Action 113:** Drag `IntroMediaPlayer` → Get → connect to **Target**
**Action 114:** Media Source → select `FMS_IntroCinematic`

**Action 115:** Right-click → search `Set Visibility` for `SkipProgressBar`
**Action 116:** Connect: `Open Source` **▶** → `Set Visibility` **▶**
**Action 117:** Set In Visibility: **Self Hit Test Invisible** (visible)

**Action 118:** Now we need to detect when the video ENDS. Drag `IntroMediaPlayer` → Get
**Action 119:** Drag off → search `Bind Event to On End Reached`
**Action 120:** Connect: `Set Visibility` **▶** → `Bind Event` **▶**
**Action 121:** On the Bind node → click red square → **Create a matching event**
**Action 122:** A red event node appears: `OnEndReached_Event`

**Action 123:** Right-click (from OnEndReached_Event) → `Set bVideoFinished`
**Action 124:** Connect: `OnEndReached_Event` **▶** → `Set bVideoFinished` **▶**
**Action 125:** Check ✅

**Action 126:** Drag `OnIntroComplete` from Event Dispatchers → **Call**
**Action 127:** Connect: `Set bVideoFinished` **▶** → `Call OnIntroComplete` **▶**

```
[Event Construct]──▶──[Open Source (MP_IntroCinematic, FMS_IntroCinematic)]──▶──[Set SkipProgressBar Visible]──▶──[Bind OnEndReached]

[OnEndReached_Event]──▶──[Set bVideoFinished ✅]──▶──[Call OnIntroComplete]
```

### Custom Event: SkipIntro

**Action 128:** Right-click → `Add Custom Event` → name: `SkipIntro`

**Action 129:** Right-click → `Branch`
**Action 130:** Connect: `SkipIntro` **▶** → `Branch` **▶**
**Action 131:** Drag `bVideoFinished` → Get → connect to Condition
**Action 132:** From Branch **True** → leave empty (already finished, do nothing)

**Action 133:** From Branch **False ▶**:
**Action 134:** Drag `IntroMediaPlayer` → Get
**Action 135:** Drag off → search `Close` (stops the media player)
**Action 136:** Connect: Branch **False ▶** → `Close` **▶**

**Action 137:** Right-click → `Set bVideoFinished`
**Action 138:** Connect: `Close` **▶** → `Set bVideoFinished` **▶**
**Action 139:** Check ✅

**Action 140:** Drag `OnIntroComplete` → **Call**
**Action 141:** Connect: `Set bVideoFinished` **▶** → `Call OnIntroComplete` **▶**

```
[SkipIntro]──▶──[Branch: bVideoFinished?]
                     │
                     True── (nothing)
                     │
                     False──▶──[Close Media Player]──▶──[Set bVideoFinished ✅]──▶──[Call OnIntroComplete]
```

### Event Destruct (cleanup)

**Action 142:** `Event Destruct` → `Close` Media Player (same as main menu cleanup)

**Action 143:** Compile ✅ → Save

---

## Step 15: Intro Cinematic Level Blueprint

**Action 144:** Open `L_IntroCinematic` level
**Action 145:** Blueprints → **Open Level Blueprint**

### Variables

**Action 146:** **+ Variable** → `IntroWidget` → type: **WBP_IntroCinematic** (Object Reference)

### Event BeginPlay

**Action 147:** From `Event BeginPlay`:

**Action 148:** Right-click → `Create Widget` → Class: **WBP_IntroCinematic**
**Action 149:** Connect: `Event BeginPlay` **▶** → `Create Widget` **▶**

**Action 150:** Right-click Return Value → **Promote to Variable** (becomes `IntroWidget`)
**Action 151:** Drag off `Set IntroWidget` → `Add to Viewport`
**Action 152:** Connect: `Set IntroWidget` **▶** → `Add to Viewport` **▶**

**Action 153:** Drag `IntroWidget` → Get
**Action 154:** Drag off → search `Bind Event to OnIntroComplete`
**Action 155:** Connect: `Add to Viewport` **▶** → `Bind Event` **▶**
**Action 156:** Click red square → **Create a matching event** → `OnIntroComplete_Event`

**Action 157:** From `OnIntroComplete_Event`:
**Action 158:** Right-click → `Open Level (by Name)`
**Action 159:** Connect: `OnIntroComplete_Event` **▶** → `Open Level` **▶**
**Action 160:** Level Name: your gameplay map path (e.g., `FirstPerson/Maps/FirstPersonMap` or whatever your game level is named)

```
[Event BeginPlay]──▶──[Create Widget: WBP_IntroCinematic]──▶──[Add to Viewport]──▶──[Bind OnIntroComplete]

[OnIntroComplete_Event]──▶──[Open Level: YourGameplayMap]
```

### Skip Input — Space or Enter

**Action 161:** Right-click → search `Space Bar` → **Keyboard Events → Space Bar → Pressed**
**Action 162:** Drag `IntroWidget` → Get
**Action 163:** Drag off → search `SkipIntro` (your custom event)
**Action 164:** Connect: `Space Bar Pressed` **▶** → `SkipIntro` **▶**

**Action 165:** Right-click → search `Enter` → **Keyboard Events → Enter → Pressed**
**Action 166:** Drag `IntroWidget` → Get
**Action 167:** Drag off → `SkipIntro`
**Action 168:** Connect: `Enter Pressed` **▶** → `SkipIntro` **▶**

```
[Space Bar Pressed]──▶──[IntroWidget → SkipIntro]

[Enter Pressed]──▶──[IntroWidget → SkipIntro]
```

**Action 169:** Compile ✅ → Save

---

# PHASE 6 — Set Main Menu as Default Level

## Step 16: Project Settings

**Action 170:** Edit → **Project Settings**
**Action 171:** Left panel → **Maps & Modes**
**Action 172:** Under **Default Maps**:
- **Editor Startup Map**: set to `L_MainMenu`
- **Game Default Map**: set to `L_MainMenu`

This makes your game always start at the main menu ✅

---

# PHASE 7 — Game Mode Override (Important!)

## Step 17: The main menu and intro levels need their own Game Mode

The main menu shouldn't spawn a character with weapons. We need a clean Game Mode.

**Action 173:** Content Browser → `Content/Netrunner/Blueprints/` → right-click → **Blueprint Class** → search **Game Mode Base** → select it
**Action 174:** Name: `GM_MainMenu`
**Action 175:** Double-click to open → Class Defaults:
- Default Pawn Class: **None** (or **Default Pawn** with no mesh — we don't want a player character in the menu)

> If "None" isn't available, create a blank Pawn Blueprint with no components and use that.

**Action 176:** Save

**Action 177:** Open `L_MainMenu` level
**Action 178:** World Settings (Window → World Settings)
**Action 179:** GameMode Override → select **GM_MainMenu**

**Action 180:** Open `L_IntroCinematic` level
**Action 181:** World Settings → GameMode Override → **GM_MainMenu**

**Action 182:** Save All (Ctrl+Shift+S)

---

# PHASE 8 — Gameplay Level Setup (Restoring Normal Input)

## Step 18: Make sure your gameplay level restores game input

When transitioning from the intro cinematic to gameplay, the input mode needs to switch back.

**Action 183:** Open your **gameplay level** (e.g., `FirstPersonMap` or wherever your game is)
**Action 184:** Open **Level Blueprint**

**Action 185:** In `Event BeginPlay` (or at the beginning of your existing chain):

**Action 186:** Right-click → `Get Player Controller`
**Action 187:** Drag off → `Set Input Mode Game Only`
**Action 188:** Connect at the START of your BeginPlay chain (before Create Widget etc.)

**Action 189:** Drag off Player Controller → `Set Show Mouse Cursor`
**Action 190:** Set Show Mouse Cursor: **UNCHECK** ☐
**Action 191:** Connect after Set Input Mode

```
[Event BeginPlay]──▶──[Set Input Mode Game Only]──▶──[Set Show Mouse Cursor ☐]──▶──[your existing nodes...]
```

**Action 192:** Compile ✅ → Save

---

# FLOW SUMMARY

```
┌─────────────────────────┐
│     L_MainMenu          │
│                         │
│  Looping Video BG       │
│  ┌───────────────────┐  │
│  │   NETRUNNER        │  │
│  │                   │  │
│  │  [ JACK IN ]      │──── Click ────┐
│  │  [ DISCONNECT ]   │  │            │
│  └───────────────────┘  │            │
└─────────────────────────┘            │
                                       ▼
┌─────────────────────────┐            │
│   L_IntroCinematic      │◄───────────┘
│                         │
│  Full-screen Video      │
│  (AI creation sequence) │
│                         │
│  "Press SPACE to skip"  │
│                         │
│  Video ends OR skip ────┼──── Opens ────┐
└─────────────────────────┘               │
                                          ▼
┌─────────────────────────┐               │
│   Gameplay Level        │◄──────────────┘
│   (FirstPersonMap)      │
│                         │
│  Your normal game with  │
│  quickhack HUD etc.     │
└─────────────────────────┘
```

---

# TEST CHECKLIST

- [ ] Launch game → Main Menu appears with looping video background
- [ ] Video loops seamlessly without pause or black frames
- [ ] Title text "NETRUNNER" is visible over the video
- [ ] Click "JACK IN" → intro cinematic starts playing
- [ ] Intro cinematic plays full-screen
- [ ] "Press SPACE to skip" text is visible at bottom-right
- [ ] Press SPACE during intro → video stops, gameplay level loads
- [ ] Let intro play to end → gameplay level loads automatically
- [ ] Gameplay level has normal controls (no mouse cursor, WASD works)
- [ ] Press Play in editor with `L_MainMenu` as default → full flow works

---

# TROUBLESHOOTING

## Video doesn't play
- Make sure `.mp4` is **H.264** codec (not H.265/HEVC)
- Make sure you called `Open Source` on the Media Player in Event Construct
- Check Media Player has **Play on Open** ✅

## Video shows black
- Check the **Material** is set to **User Interface** domain
- Check the **Texture Sample** uses Sampler Type = **External**
- Make sure you selected the correct **Media Texture** (the `_Video` asset)

## Menu video doesn't loop
- Open `MP_MainMenuLoop` → verify **Loop** is ✅

## Can't click buttons
- Make sure `Set Input Mode UI Only` is called in the Level Blueprint
- Make sure `Set Show Mouse Cursor` is ✅

## Skip doesn't work
- Make sure `IntroWidget` variable is set (Promote to Variable from Create Widget)
- Make sure keyboard events in Level Blueprint call `SkipIntro` on the widget

## Character spawns in menu level
- Set **GameMode Override** to `GM_MainMenu` in World Settings
- Make sure GM_MainMenu has Default Pawn = None

---

# 🎉 DONE!

Your game now has:
✅ A cinematic main menu with looping AI-generated video background
✅ A skippable intro cinematic that plays between menu and gameplay
✅ Clean transitions: Menu → Intro → Game
✅ Proper input handling at each stage
