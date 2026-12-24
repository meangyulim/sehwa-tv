# animated-3d-ascii-christmas-tree

https://meangyulim.github.io/animated-3d-ascii-christmas-tree/ : the screen of the season, changing by itself with the date
https://meangyulim.github.io/animated-3d-ascii-christmas-tree/preview/ : drafts and the plan of the year

- `index.html`: the frame that picks the screen of the day from `themes/plan.js`
- `themes/plan.js`: the year. `page` is the screen shown in that period, `drafts` are those that can be chosen with the remote control; a choice is kept in that browser alone
- `themes/newyear/dot.html`, `line.html`, `plane.html`, `light.html`: four works for 2027, the year of the red sheep; `themes/art.js` is what they share
- `themes/newyear/zodiac.html`: the rabbit of the school reads, and the animals of the last years hop out of its book. The drawings and the game are in `themes/newyear/zodiac/`; after a change of a drawing run `pack.js` there
- `themes/agenda.js`: the school calendar shown on the screens, and the solar terms
- weather: Open-Meteo, school lunch: NEIS open data; both asked by the page itself, no keys
- `themes/christmas/index.html`: built by `python3 tv/build.py` from `wallpaper/index.html` (never changed) and the parts in `tv/`
