# Lantern Lane

A hand-drawn spot-the-difference game: five canvas night scenes, a magnifier, three hints a scene, a timer with star ratings, and synth sound. Built for [make.fun's best spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aladewealth/lantern-lane/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aladewealth/lantern-lane/reward.svg)

## Run

Serve the game folder and open it in a desktop browser:

```
node serve.ts
```

Then open http://localhost:8080. Play with keyboard and mouse: click a difference on either panel, H for a hint, M to mute.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT
