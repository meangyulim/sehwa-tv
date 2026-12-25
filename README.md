# sehwa-tv

https://meangyulim.github.io/sehwa-tv/ : the screen of the season, changing by itself with the date
https://meangyulim.github.io/sehwa-tv/preview/ : for the telephone and the computer: what is up now, the screens to choose from, the calendar

- `index.html`: the frame that picks the screen of the day from `themes/plan.js`. On a telephone held upright it shows the picture as wide as the hand with its name, and turns it to fill the screen at a touch
- `themes/plan.js`: the year. `page` is the screen shown in that period, `drafts` are those that can be chosen: one alone, several that take turns (every ten minutes, half hour, hour or day), or one for a single day
- `preview/index.html`, `desk.js`, `desk.css`: the page for the telephone and the computer. `preview/tv.html`: the pictures the television itself offers; its remote control picks a screen and nothing else
- `themes/link.js`: how a choice gets from the telephone to the television. It is a signed letter in a public drop (textdb.dev); the television reads it four times a minute, throws away what is not signed, and leaves a note of what it shows. The key to sign with is only in the link the staff room uses (`preview/#…`) and must never be put into this repository. If the link gets into the wrong hands: make a new pair of keys and put the public half (`x`, `y`) into `link.js`. If the drop goes away, only `call` there has to change; the television then keeps to what it knows, and to its remote control
- `tv/stamp.py`: run it before every commit; it marks scripts and styles in the pages with what is in them, so that no browser mixes an old file with a new page
- `tv/tests/`: `choice.js` (remote control), `phone.js` (telephone to television, with a drop of its own), `season.js`, `works.js`, `sky.js`
- `themes/newyear/dot.html`, `line.html`, `plane.html`, `light.html`: four works for 2027, the year of the red sheep; `themes/art.js` is what they share
- `themes/newyear/zodiac.html`: the rabbit of the school reads, and the animals of the last years hop out of its book. The drawings and the game are in `themes/newyear/zodiac/`; after a change of a drawing run `pack.js` there
- `themes/newyear/pixel.html`: the rabbit and the sheep walk through the twelve months, drawn dot by dot like a game of a pocket console. `themes/newyear/pixel/year.js` holds the months, the other files there the drawings (`pack.js` puts them on one sheet)
- `themes/newyear/table.html`: the diner of the rabbit, where the animals of the years eat rice cake soup and grow a year older. Drawings, guests and dishes are in `themes/newyear/table/` (`pack.js` there as well)
- `themes/winter/knit.html`, `ice.html`, `kite.html`: three drafts for the deep of winter (16 January to the end of February): a scarf that is knitted a stripe a day in the colour of the day's temperature, a frozen pond with the emblem in the ice, kites in the wind of the day. `kit.js` is what the last two share. `moon.html` is a fourth, and the one that comes up by itself: the rabbit of the school sits in the moon of the day, which is lit as much, and on the side, as the moon in the sky
- `themes/cast/`: the figures for the seasons to come, drawn by the page itself. `rabbit.js` is the rabbit of the school, which every season keeps; `stage.js` sets such figures on a sheet for the graphics chip; the other files are casts to choose from (space, folded paper, pots, letters, the things of a staff room, the weather)
- `themes/agenda.js`: the school calendar shown on the screens, and the solar terms
- weather: Open-Meteo, school lunch: NEIS open data; both asked by the page itself, no keys
- `themes/christmas/index.html`: built by `python3 tv/build.py` from `wallpaper/index.html` (never changed) and the parts in `tv/`
