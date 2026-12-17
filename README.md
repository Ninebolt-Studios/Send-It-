<p align="center"><img src="si-round.png" alt="Send It" width="140"></p>
<h1 align="center">⛷️ Send It</h1>
<p align="center">Freestyle skiing by <b>Ninebolt Studios</b>. Huck corks, flips and grabs off huge kickers, slide rails, and beat bots or your friends in live jams. Free in your browser on iPhone, iPad, Android and PC.</p>

<p align="center"><b><a href="https://ninebolt-studios.github.io/Send-It-/">▶ PLAY NOW</a></b></p>

- 📲 **App (iPhone/iPad):** https://ninebolt-studios.github.io/Send-It-/SendIt.mobileconfig
- 🌐 **Ninebolt Studios:** https://ninebolt-studios.github.io/Ninebolt-Studios-Website/

## Events
| | |
|---|---|
| 🏔️ **Slopestyle Jam** | You and 5 bot riders drop into the same course at the same time: rails, boxes and 4 kickers. Highest score wins |
| 🚀 **Big Air** | 3 hits on a monster jump (over 3 seconds of air). Your best 2 hits count |
| ✋ **Game of SEND** | Like S.K.A.T.E. on skis: the setter lands a trick, the other rider has to match it or take a letter. Spell SEND and you lose |
| 🌲 **Free Ride** | A long random course with no rules |
| 🌐 **Online jams** | Up to 8 riders (plus bots if you want) on the same course, live. Share a 4-letter code |

**3 mountains:** Bluebird Bowl (sunny, friendly jumps), Summit Line (big kickers, long rails, sunset) and Night Lights (floodlit park under the stars).

## Tricks
| | |
|---|---|
| ⤴ **Pop** | Hold JUMP to crouch, let go to pop. Pop right at the lip for a ⚡ perfect pop (faster spins) |
| 🔄 **Spins + flips** | In the air: left/right spins, back = backflip, forward = frontflip |
| 🌀 **Corks** | Spin and hold back at the same time to go off-axis. More spin = more corks: Cork 5, Cork 7, Double Cork 10, Triple Cork 14… Forward + spin = Bio |
| ✊ **Grabs** | Mute, Safety, Japan and Tail. Hold for longer to score more, and let go before you land |
| 🛤️ **Rails + boxes** | Pop onto them and slide. Land sideways for a slide. Spin onto a rail for a bonus |
| 🎯 **Trick assist** | Let go of the stick and you finish the rotation you're in (great on touch screens; turn it off in Settings for full control) |

Every trick is named the way you rode it, like *Switch Double Cork 10 Mute*.

## Scoring
- Rotation is worth more the further you go (a 720 pays about 3.4× a 360)
- Grabs: up to +30% (+10% for two different grabs), switch takeoffs +20%, upside-down +15% per inversion, plus airtime and height
- Landing: 💯 perfect (+25% and +600), clean, or sketchy (−40%). Land crooked or flat and you bail
- **Lines:** tricks back to back build a multiplier up to ×2
- Repeating a trick pays less (70%, 45%, 30%), so mix it up

**Controls:** A/D steer + spin · W tuck / frontflip · S brake / backflip · Space jump · Shift cork · J mute · K safety · L japan · I tail · R restart · Touch: joystick (diagonal down = cork) + JUMP, MUTE, JAPAN and CORK buttons · Controller: left stick, Ⓐ jump, RB cork, Ⓧ Ⓨ Ⓑ LB grabs

## Features
- 🤖 Bot riders with 3 skill levels (Chill, Pro, Legend) who ride the course with you and do real tricks
- 🎬 Slow-motion replay of your best trick after every run
- 🎓 2-minute tutorial (◎ 250 the first time)
- 🎨 Locker: 10 jacket colours, 6 skis (Inferno, Zebra, Glacier, Gold, Neon…) and 5 helmets
- 🎁 Daily rewards + 🏆 14 achievements (yes, there's one for a Cork 7)
- ☁️ Accounts: same login as every Ninebolt game, with a leaderboard on the Ninebolt website
- ⚙️ Settings (trick assist, camera distance, touch button size, graphics), 🎁 gift codes, 📲 installs as an app, ✨ updates itself

## 🗂️ How the code is organised
- `index.html`: the page layout (menus, HUD, buttons)
- `js/game.js`: the whole game in JavaScript (three.js 3D engine). Jumps are built from real ballistics, so the landing always matches the takeoff
- `css/style.css`: all the styling
- `sw.js`: offline support
- `tools/release.py`: Python release helper (checks the code, bumps version stamps, triggers the auto-updater)

## Updates
| Version | What's new |
|---|---|
| **v11** | **🛤️ New event: Rail Jam.** A whole course of rails and boxes (14 features, only 2 small kickers) where every rail and box trick scores **double**. You + 5 bots, and you can pick it for online rooms too |
| **v10** | **🎆 New Year event (Dec 31 – Jan 2):** fireworks over every mountain, a live countdown to 2027 at the top of the screen with a fireworks finale at midnight, and everyone gets free **2027 Gold skis** that stay yours forever |
| **v9** | **New mountain: 🌌 Aurora Peak.** A night run under green and purple northern lights, and the longest line yet: 6 jumps, a triple rail set, a long rail and a box pair |
| **v8** | Friends hosting a **Boltrush** online race now show a **Join in Boltrush** button |
| **v7** | **👥 Friends:** add friends by their 6-letter friend code (the same code in every Ninebolt game, including Ashfall), see who's online and what they're playing, and tap **Join** to hop into their room, even if they're in a different Ninebolt game. **💬 Quick chat** in online rooms: tap 💬 during a match (or the buttons in the room lobby) to send preset messages like “GG 🤝”, “Nice! 🔥” or “Rematch? 🔁” to everyone in the room (preset messages only, no typing). |
| **v6** | **🎄 Christmas event (Dec 14 – Jan 2):** decorated Christmas trees with twinkling lights, presents and snowmen down every run, and everyone gets a free **🎅 Santa hat** and **Holly skis** that stay yours after Christmas |
| **v5** | **More cosmetics + playtime rewards.** 5 new skis (Camo, Sunset, Carbon, Candy, Galaxy), 6 new helmets (Bunny, Pirate, Astronaut, Party + playtime ones) and 6 new jacket colours. **⏱ Playtime rewards** unlock free the longer you ride: Frostbite skis (30 min), Halo (1 h), Aurora skis (3 h), Inferno Crown (6 h), Legend skis (10 h), Champion helmet (25 h); your time riding shows in the Locker and saves to your account. **Tougher bots** on every difficulty (Legend bots now throw doubles and big corks). Coins per run reduced so cosmetics take longer to earn |
| **v4** | **☕ Support button:** a new link in the menu opens the Donate tab on the Ninebolt website. Donating is optional and never unlocks anything: the game stays 100% free |
| **v3** | **Fixed: riding into mountains.** Some of the giant background mountains were so wide their slopes cut right through the course, so you could ski straight into a mountain face. Every mountain now stays well clear of every course on every mountain and event |
| **v2** | **Big visual upgrade + bug fixes.** Kickers are now real shaped jumps with side walls (ride over them or around them), new jointed riders that bend their knees and elbows and do proper grabs, bright snow with corduroy grooming, blue skies with clouds, starry night sky, orange safety netting, banners, a start hut and a cheering crowd at the finish. Bots now drop in ahead of you one by one instead of piling onto the same jump. Fixed: an invisible wall beside kickers that could launch you into the sky, the camera dipping into the snow, and the menu camera |
| **v1** | First release: freestyle skiing with Slopestyle Jam, Big Air, Game of SEND, Free Ride and online jams, 3 mountains, bot riders, corks, flips, grabs, rails, trick replays, tutorial, locker, daily rewards, achievements, accounts, app |
