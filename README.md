# Userscripts

Personal Tampermonkey userscripts.

## Install

Install a script by opening its raw `.user.js` URL in a browser with Tampermonkey (or Violentmonkey / Userscripts on iOS) enabled.

| Script | Description | Install |
| --- | --- | --- |
| `speexx-hotkeys.user.js` | Keyboard and two-finger touch shortcuts for Speexx exercises | [Install](https://raw.githubusercontent.com/gogamid/userscripts/main/speexx-hotkeys.user.js) |

## Speexx Exercise Hotkeys

Works on `https://portal.speexx.com/articles/*`.

### Keyboard

| Key | Action |
| --- | --- |
| `p` | Play sentence audio |
| `u` | Play your recording |
| `r` | Start/stop recording |
| `h` | Previous exercise |
| `l` | Next exercise |

Keys are ignored while typing in inputs or when modifier keys (`Ctrl`, `Cmd`, `Alt`) are held.

### Two-finger touch gestures (phone/tablet)

| Gesture | Action |
| --- | --- |
| Two-finger tap | Play sentence audio |
| Two-finger swipe right | Next exercise |
| Two-finger swipe left | Previous exercise |
| Two-finger swipe up | Record |
| Two-finger swipe down | Play your recording |

One-finger scroll/tap and two-finger pinch zoom stay native. A small toast confirms the triggered action.
