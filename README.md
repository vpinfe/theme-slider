# Slider

A desktop and cab theme. Each table's backglass fills the screen, and a neon card slides up
over it with the playfield, the table's name, authors and a row of lamps for the features it
ships with. A lamp the table has glows green; one it lacks is a dark red. A step or a page
jump slides the card up from below. On a tall cabinet screen the playfield goes above the
words.

![Slider](preview.png)

Requires VPinFE 3.0 or later (`min_vpinfe` in `manifest.json`). This is the 3.0 rebuild of
Slider, so its version is 2.0.0. The separate Slider Video theme is part of this one now:
turn on **Play the playfield video**.

## What is here

```
manifest.json         name, version, author, min_vpinfe and the windows the theme draws
options.json          the options a person can change, with their defaults
index_playfield.html  the playfield page
style.css             the look
theme.js              the behavior
locales/en.json       the theme's own words; add <language>.json to translate them
preview.png           shown in the theme list
```

The backglass fills the screen with `object-fit: cover`, so it is cropped, not stretched,
on a screen of another shape. The page loads the Orbitron font from Google Fonts. A cabinet
with no internet connection falls back to the system sans-serif.

## The two JSON files

JSON cannot carry comments, so what each field does is here.

`manifest.json`

| Field | What it does |
| --- | --- |
| `name`, `version`, `author`, `description` | Shown in the theme list. `version` is the theme's own release number |
| `preview_image` | The screenshot shown in the theme list |
| `type` | `both`: the theme adapts to a desktop screen or a cabinet |
| `min_vpinfe` | The oldest VPinFE that can run the theme |
| `windows` | The pages the theme draws. Slider draws `playfield` only, so core's backglass and score view pages are used |
| `change_log` | A string, shown as "What's new" to someone installing or updating the theme |

`options.json` declares what a person can change under the theme's settings. Slider declares
one:

| Key | Type | Default | What it does |
| --- | --- | --- | --- |
| `playfieldVideo` | boolean | off | Plays the table's playfield video on the card in place of the picture, for a table that has one. A table without a video still shows its picture |

## The four parts of theme.js

`theme.js` has four parts, in this order, each commented:

1. **Options** - read what `options.json` declared from `vpin.themeConfig`.
2. **The backglass** - two stacked pictures. The new table's backglass loads into the one at
   the back and then fades in over the other. A table with no backglass fades the screen
   to black.
3. **The card** - draw the selected table: name, authors, year, manufacturer and type, the
   playfield picture or video, and the lamps (Nfozzy, Fleep, SSF, FastFlips, LUT, Scorbit,
   FlexDMD, AltSound, AltColor, PuP-Pack). The theme draws the playfield itself: it makes
   a `<video>` or an `<img>`, then turns it a quarter when it is wider than tall, or by the
   playfield media rotation setting (`[Media] playfieldmediarotation`) when it is a number, 0 included, so a desktop capture stands
   upright in the tall box. In the collection picker the card shows the collection's name,
   its table count and its picture.
4. **Messages** - hand every message to core, then redraw. A step or a page jump slides the
   card up; anything else cuts.

## The page

| Element | What it holds |
| --- | --- |
| `.backdrop` (two) | The backglass, one fading into the other |
| `#card` | The sliding card |
| `#preview` | The playfield picture or video, drawn by `theme.js` |
| `#collection-art` | A collection's picture, shown in the picker in place of `#preview` |
| `#name`, `#authors`, `#meta` | The title, the authors, and year / manufacturer / type |
| `#features-heading`, `#features` | The lamps' heading and the lamps |
| `#empty` | "No tables found", shown when the list is empty |

The page's outermost element carries `vpinfe-upright`, so core can turn the whole page for a
cabinet screen mounted on its side. Sizes in `style.css` are in `cqw` and `cqh`, the stage's
own width and height, so the card keeps its shape when the page is turned.

## What core does, so this theme does not

| Core handles | The theme's part |
| --- | --- |
| Keys, buttons and the remote: stepping, paging, the menu and the collection picker | Launch on `select` |
| Moving the selection and wrapping around the list | Draw the selected table (`activeList().current`) |
| Choosing the table's media and its fallbacks | Ask for the backglass, the playfield picture and the playfield video by name |
| Audio for the selected table | Nothing |
| Preloading the neighbors | Nothing |
| Turning the page for a sideways cabinet screen | `vpinfe-upright` on the stage, and the quarter turn of the playfield picture |
| The loading indicator while a table starts | Restyle `.vpinfe-launch-spinner` |
| Attract mode | Nothing |
| The backglass and score view pages | Nothing: Slider ships none, so core's are used |

## Opt-outs

Slider uses none. There is no `config.json`.
