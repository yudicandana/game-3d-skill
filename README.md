# Game 3D Skill

**Build and play 3D browser games with Codex and Three.js.** Start with a game of your own or explore two complete examples. Each includes editable source, gameplay tests, and an offline HTML download.

| [Siaran Terakhir](#siaran-terakhir) · First-person horror | [Sunbreak](#sunbreak) · Alpine air rally |
| --- | --- |
| [![The tape recorder and opening screen of Siaran Terakhir](media/siaran-terakhir.jpg)](examples/Siaran-Terakhir.html) | [![Banking toward a gold ring above an alpine lake](media/needle-run.jpg)](examples/Sunbreak.html) |
| [Download horror game](https://github.com/yudicandana/game-3d-skill/raw/refs/heads/main/examples/Siaran-Terakhir.html) · [Source](skills/game-3d-skill/assets/siaran-terakhir/game) | [Download flight game](https://github.com/yudicandana/game-3d-skill/raw/refs/heads/main/examples/Sunbreak.html) · [Source](skills/game-3d-skill/assets/template/game) |

Open either downloaded HTML file in Chrome with WebGL 2. Everything needed to play is inside the file. To build your own, [install the skill](#install-the-skill) or [run the examples from source](#run-the-examples-from-source).

## Siaran Terakhir

It’s 03:17 at Radio Malam. Three tapes are missing. Something in the corridors can hear your footsteps. You can run, creep away, or turn around and hold your flashlight on it. Bring the tapes back to the transmitter and tune the radio before the signal cuts out.

**Content note** — Sudden sounds, flickering lights, and jump scares. Set a comfortable volume before playing.

<p align="center">
  <img src="media/radio-hall.jpg" width="49%" alt="A flashlight illuminates the sign outside Studio A">
  <img src="media/radio-dial.jpg" width="49%" alt="Frequency controls with the dark corridor behind the tape recorder">
</p>

| Action | Desktop | Touch |
| --- | --- | --- |
| Walk and look | WASD and mouse, or arrow keys to turn | Left stick and swipe on the right |
| Run or sneak | Hold Shift or C | Hold Lari to run |
| Collect a tape or use the recorder | E | Context button on the right |
| Toggle flashlight | F | Senter |
| Open map or pause | M or P | Map or pause icon |
| Tune the radio | Left and right arrows | − and + |

The game is in Indonesian. The [horror design guide](skills/game-3d-skill/references/horror-design.md) explains how the patrol reacts to sound, how flashlight exposure works, and why the final puzzle has a separate retry point.

## Sunbreak

Press **1**, **2**, or **3** to choose a mission, then **Enter** to fly. Steer with **WASD** or drag the mouse. Press **H** for controls and **R** to retry.

| Needle Run | Lifeline | Last Light |
| --- | --- | --- |
| Thread ten rings. Start the turn before you reach the next gate. | Press **F** before crossing the smoke. Your supplies drift forward under the parachute. | Lower the gear with **G**, ease the nose up just before touchdown, and hold **Space** to stop. |

<p align="center">
  <img src="media/lifeline.jpg" width="49%" alt="Flying a dawn supply run over the lake">
  <img src="media/last-light.jpg" width="49%" alt="Approach to runway 36 at sunset">
</p>

See the [flight design guide](skills/game-3d-skill/references/flight-design.md) for terrain, camera, collision, and scoring. The [Senja configuration](examples/senja.config.js) changes the [aircraft colors, title, and mission names](media/senja.jpg).

## Install the skill

For a fresh installation on macOS or Linux, run the following in a terminal. This copies the skill with both examples and leaves an existing installation untouched.

```sh
git clone https://github.com/yudicandana/game-3d-skill.git
cd game-3d-skill
skills_dir="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$skills_dir"
test ! -e "$skills_dir/game-3d-skill" && cp -R skills/game-3d-skill "$skills_dir/"
```

Start a new Codex chat and mention `$game-3d-skill`. The [skill instructions](skills/game-3d-skill/SKILL.md) are in Indonesian. You can prompt in English or Indonesian.

### Try a prompt

> $game-3d-skill Buat versi Siaran Terakhir di stasiun kereta yang tutup tengah malam. Gunakan bunyi langkah di peron sebagai petunjuk, uji apakah pemain bisa lolos, lalu ekspor ke HTML offline.

> $game-3d-skill Buat versi Sunbreak bernama Senja. Cat pesawatnya biru dan ganti nama misi menjadi Lintas, Bantuan, dan Pulang. Uji ketiga misi lalu ekspor jadi satu HTML offline.

> $game-3d-skill Build a downhill 3D racing game through a pine forest. Give me three switchbacks, a chase camera, and a ghost of my best run. Test a full race and export an offline HTML file.

## Run the examples from source

Run either block from the repository root using Node.js 22.7 or newer and npm. Pick a new destination folder. The simulation tests work without dependencies. The build and browser tools may need internet access on the first installation.

### Horror

```sh
node skills/game-3d-skill/scripts/create.mjs --horror ../my-horror
cd ../my-horror
npm test
npm ci --prefer-offline --no-audit --no-fund --ignore-scripts
npm run build
npm run test:browser
```

Open `Siaran-Terakhir.html`. Edit `game/sim.js` for the floor plan, hearing distances, flashlight, and radio. Match signs and props in `game/world.js` to the new layout.

Run `npm run test:all` to rebuild and check the full game, including capture, flashlight defense, retrying after a missed frequency, and touch controls in Chrome emulation. Inspect screenshots in `qa/`.

### Flight

```sh
node skills/game-3d-skill/scripts/create.mjs ../my-flight
cd ../my-flight
npm test
npm ci --prefer-offline --no-audit --no-fund --ignore-scripts
npm run build
npm run test:browser
```

Open `dist/index.html`. Edit `game/config.js` to change the course, supply targets, aircraft colors, and title. Rebuild after edits. The simulation flies all three missions and checks crash recovery. Browser tests capture the menus and flights in `dist/`.

Both browser suites open the exported file offline. They use desktop Chrome by default. Set `CHROME_PATH` to use a specific Chromium executable. After changing a route, adapt the test inputs to the new course or floor plan.

## Credits

Each example bundles Three.js and its fonts. The license notices ship inside the HTML downloads and alongside the [horror assets](skills/game-3d-skill/assets/siaran-terakhir/game/vendor) and [flight assets](skills/game-3d-skill/assets/template/game/vendor). Sunbreak also includes its [MIT license](skills/game-3d-skill/assets/template/LICENSE).
