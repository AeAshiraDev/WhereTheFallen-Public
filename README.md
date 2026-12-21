# Where the Fallen

Explore, build, and survive in a voxel world that runs in your browser.

The game is still a work in progress. The character models were made by hand, without AI, using Customizable Player Models (CPM), a Minecraft mod. The bundled CPM viewer includes its [MIT license](vendor/cpm-native/LICENSE.txt).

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

## Run it locally

The repo includes a browser build. From the project folder, run:

```sh
php -S 127.0.0.1:8000 -t .
```

Open [localhost:8000](http://127.0.0.1:8000/). The multiplayer lobby needs PHP with SQLite support. If you edit the client code, run `npm install` and `npm run build`.

[คู่มือภาษาไทย](README-TH.md)

