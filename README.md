# Where the Fallen

Explore, build, and survive in a voxel world that runs in your browser.

The game is still a work in progress. The character models were made by hand, without AI, using Customizable Player Models (CPM), a Minecraft mod. The bundled CPM viewer includes its [MIT license](vendor/cpm-native/LICENSE.txt).

## Licensing

- **Game source code:** [MIT License](LICENSE), limited to original code that the project creator has the right to license.
- **Handmade CPM character models:** [Free Use, No Sale, Attribution Required](model/LICENSE.txt). Download, use, edit, and share them for free as a thank-you for following the project. Do not sell the models (including modified versions) or claim authorship of the original work; keep the creator credit. The models are not MIT-licensed.
- **Other artwork and assets:** Not automatically covered by MIT. Third-party materials retain their respective licenses; see [CPM runtime MIT license](vendor/cpm-native/LICENSE.txt), the notices in [vendor](vendor/), and [skin credits](assets/skin-credits.json).

## Features

- **Open world** – Procedurally generated terrain, biomes, caves, floating islands, and ruins to explore.
- **Survival & Creative** – Mining, crafting, farming, building, equipment, and skill progression.
- **Combat & movement** – First- and third-person gameplay, dodging, parrying, wall climbing, and grappling hooks.
- **Vehicles** – Build and drive your own cars, aircraft, and submarines using blocks and vehicle cores.
- **Portals** – Build linked portals and see through them in real time.
- **NPC workers** – Assign companions to gather resources, craft tools, and deliver items to storage.
- **Living world** – Falling trees, wildlife, strange creatures, changing weather, and seasons.
- **Character customization** – Minecraft skins and custom animated CPM models.
- **Multiplayer** – WebRTC peer-to-peer rooms, text chat, and proximity voice chat.
- **Graphics & controls** – WebGL rendering, distant terrain LOD, adjustable graphics, and touch controls for mobile.

The game is still very much a work in progress. Combat, movement, and NPC behavior are especially buggy and need a lot more work. Don't expect too much from the game just yet. I'm still experimenting, fixing things, and playtesting as I go.

## To-do

- [ ] Tune performance and make the game run more smoothly.
- [ ] Keep reworking the GUI until it feels right.
- [ ] Rework the AI-generated textures by hand.
- [ ] Replace or rework the AI-generated placeholder mob models.
- [ ] Add music.
- [ ] Redo all sound effects.
- [ ] Get all the core gameplay systems working properly.
- [ ] Find the right default settings for the game, such as mob spawn rates and world generation.
- [ ] Add more tools to help with development and asset creation.

## Screenshots

[![Title screen with the player character standing in the world](docs/screenshots/title-screen.png)](docs/screenshots/title-screen.png)

<details>
<summary>More screenshots</summary>

| In the world | |
| --- | --- |
| [![Wildflowers and trees in the forest](docs/screenshots/forest-floor.png)](docs/screenshots/forest-floor.png) | [![The forest at sunset](docs/screenshots/forest-at-sunset.png)](docs/screenshots/forest-at-sunset.png) |
| [![Sky whales flying above the forest](docs/screenshots/sky-whales.png)](docs/screenshots/sky-whales.png) | [![World map showing a chain of islands](docs/screenshots/world-map.png)](docs/screenshots/world-map.png) |

| Menus and inventory | |
| --- | --- |
| [![Creative and Survival worlds in the world selector](docs/screenshots/world-selection.png)](docs/screenshots/world-selection.png) | [![Dressing Room with explorer skins and CPM model controls](docs/screenshots/dressing-room.png)](docs/screenshots/dressing-room.png) |

[![Storage cabinet, inventory, and character stats](docs/screenshots/storage-cabinet.png)](docs/screenshots/storage-cabinet.png)

</details>

## Getting started

You can run the game using any web server that supports PHP 8.x and PDO SQLite, such as XAMPP, UwAmp, Apache, or Nginx with PHP-FPM.

1. Download or clone this repository.
2. Place the project in your web server's document root (or a subdirectory).
3. Make sure the `pdo_sqlite` extension is enabled.
4. Start your web server and open the game in your browser.

The repository already includes a browser build, so Node.js and npm are not required to play. If you modify the client source, run `npm install` and `npm run build`.

For multiplayer, the lobby needs a writable SQLite storage directory outside the web root. The public build uses STUN without TURN, so some network connections may not work. HTTPS is recommended for hosting and required for microphone access outside localhost.

### Development tools

Asset Studio and related editing tools are included for local development, not for public gameplay. Before deploying a public server, remove or block access to the development-only editing and publishing endpoints (`asset-studio.php`, `sound-studio.php`, and `mob-art-publish.php`) to avoid unauthorized changes to game assets. Hiding a menu button alone is not enough. If you use a server other than Apache, apply equivalent access restrictions instead of relying on the included `.htaccess`.

[คู่มือภาษาไทย](README-TH.md)
