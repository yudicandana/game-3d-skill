# Game 3D Skill

**Build a 3D browser game with Codex, then play it offline.** This skill guides camera placement, controls, physics, level design, and playtesting. It includes a complete Three.js flight game you can fly, take apart, and change.

[Download Sunbreak](https://github.com/yudicandana/game-3d-skill/raw/refs/heads/main/examples/Sunbreak.html) · [Install the skill](#install-the-skill) · [Explore the source](skills/game-3d-skill/assets/template/game)

![Sunbreak banking toward the first gold ring above an alpine lake](media/needle-run.jpg)

## Fly Sunbreak

Save [Sunbreak.html](examples/Sunbreak.html) with GitHub’s download button. Open the file in desktop Chrome with WebGL 2. The game, engine, and fonts travel together in one file.

Press **1**, **2**, or **3** to choose a mission, then **Enter** to fly. Steer with **WASD** or drag the mouse. Press **H** for controls and **R** to retry.

| Needle Run | Lifeline | Last Light |
| --- | --- | --- |
| Thread ten rings. Start the turn before you reach the next gate. | Press **F** before crossing the smoke. Your supplies drift forward under the parachute. | Lower the gear with **G**, ease the nose up just before touchdown, and hold **Space** to stop. |

<p align="center">
  <img src="media/lifeline.jpg" width="49%" alt="Flying a dawn supply run over the lake">
  <img src="media/last-light.jpg" width="49%" alt="Approach to runway 36 at sunset">
</p>

## Install the skill

For a fresh installation on macOS or Linux, run the following in a terminal. It copies only the skill folder into your local Codex skills directory.

```sh
git clone https://github.com/yudicandana/game-3d-skill.git
cd game-3d-skill
skills_dir="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$skills_dir"
test ! -e "$skills_dir/game-3d-skill" && cp -R skills/game-3d-skill "$skills_dir/"
```

Start a new Codex chat and mention `$game-3d-skill`. The [skill instructions](skills/game-3d-skill/SKILL.md) are in Indonesian. You can prompt in English or Indonesian.

### Try a new game

> $game-3d-skill Build a downhill 3D racing game through a pine forest. Give me three switchbacks, a chase camera, and a ghost of my best run. Test a full race and export an offline HTML file.

### Ubah contoh Sunbreak

> $game-3d-skill Buat versi Sunbreak bernama Senja. Cat pesawatnya biru dan ganti nama misi menjadi Lintas, Bantuan, dan Pulang. Uji ketiga misi lalu ekspor jadi satu HTML offline.

![Senja shows the blue aircraft and Indonesian mission names](media/senja.jpg)

The [Senja configuration](examples/senja.config.js) changes the title, paint scheme, and mission names. For flight projects, the skill includes a working template and automated tests. For other genres, it guides Codex through building the requested game and writing tests for its mechanics.

## Run the flight template yourself

From the repository root, use Node.js 22.7 or newer and npm. The destination directory must be new. The example below creates an editable sibling folder.

```sh
node skills/game-3d-skill/scripts/create.mjs ../my-flight
cd ../my-flight
npm test
npm ci --prefer-offline --no-audit --no-fund --ignore-scripts
npm run build
npm run test:browser
```

Open `dist/index.html`. Edit `game/config.js` to change the course, supply targets, aircraft colors, and title. Rebuild after edits. The first dependency installation may need internet access.

- **Simulation tests** fly the three original missions and check recovery after a crash. If the course changes, revisit the test pilot’s inputs and medal thresholds.
- **Browser tests** launch the exported game offline in desktop Chrome, exercise the menus and controls, and capture screenshots in `dist/`. Set `CHROME_PATH` to use a specific Chromium executable.

See the [flight design notes](skills/game-3d-skill/references/flight-design.md) for the terrain, camera, collision, and scoring details. The game template carries its [MIT license](skills/game-3d-skill/assets/template/LICENSE). Three.js and the bundled fonts retain their [original notices](skills/game-3d-skill/assets/template/game/vendor).
