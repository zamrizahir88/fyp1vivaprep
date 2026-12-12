# Viva Presentation Preparation · FYP1 talk

Interactive web slides for the NMK30004 Final Year Project I weekly talk at FKTEN, Universiti Malaysia Perlis (9 December 2026).

**Live deck:** https://zamrizahir88.github.io/fyp1vivaprep/

## Presenting

| Key | Action |
| --- | --- |
| `→` `Space` `PageDown` (clicker) | Next step, tab or slide |
| `←` `PageUp` | Back |
| `O` | Overview: jump to any slide |
| `F` | Fullscreen |
| `T` | Countdown timer: type any length (`90` = 90 min, `1:30` = 1 h 30 min) or pick 30/60/90 min/2 h |
| `P` | Presenter view (opens a second window) |
| `R` | Reveal all mistakes on a weak slide |
| `B` | Blackout screen |
| `C` | Hide the bottom bar |
| `L` | Light / dark theme (also the half-circle button). Test both in the hall and keep the clearer one |
| `H` | Help |

The bottom bar lights up the rubric criteria (A1–C6) each slide supports.

### Countdown timer

Set it before you start. Once set, a chip in the bottom bar shows the time left: amber at 10 minutes, red at 5 minutes, flashing when time is up. Click the chip to open the controls. The timer survives a page refresh and is shared with the presenter view.

### Presenter view

Press `P` (or the presenter button in the bottom bar). Put the deck window on the projector and keep `presenter.html` on the laptop. It shows the current slide, the next slide, speaker notes with planned times for a 5:00–7:00 pm talk, the countdown, and how far ahead or behind plan you are. The arrow keys and a clicker work in either window. Notes are in `js/notes.js`.

### Section 4 slides

Each section slide has three tabs: **How-to → Weak → Best**. `→` moves through them. On the weak slide, click a mistake to mark it, click again to un-mark it; **Reset** restores the slide.

## Live polls (Firebase)

Opening poll (slide 2) and closing poll (slide 43).

1. Students scan the QR code and open `poll.html`.
2. They rate their confidence 1–5 (**once per phone**). The words box unlocks after rating; they can then send as many words as they like (fears at the start, feelings at the end). Each word is tagged with the sender's rating.
3. Type the poll length in minutes next to **Start**, then press **Start**. Only the counts show while it runs.
4. When time is up nothing is revealed: the screen says "Time's up!". Open a result yourself when you are ready.
5. Results:
   - **Mood + fears / words**: one box, animated emoji with counts on top, the words below (coloured by the sender's mood). Click an emoji to show only those words; click again for all. On the closing poll the divider shows before → after averages.
   - **Confidence / Before / after**: the rating chart.
   - **Fears / Words**: bubbles (click to highlight, double-click to hide). **Word cloud**: common words.
6. **Hide QR** gives the results more room; **Show QR** brings it back.
7. **New session** (click twice) creates a fresh poll with a new QR code. Old answers are kept; reopen them from **Sessions**.
8. **Sessions** lists earlier sessions of that poll. **Open** shows a session's results again (and its QR, so more answers can come in). Without signing in it lists the sessions opened on this laptop. **Presenter sign-in** (Google, zamrizahir@unimap.edu.my only) lists every session from any laptop with its counts, and adds **Delete** (click twice) to remove a test session's answers and ratings for good. Students never sign in.

The before/after comparison uses the opening poll id saved in the same browser, so run both polls from the same laptop and browser.

Data lives in Firestore project `fyp1vivaprep`: words in `polls/{pollId}/responses`, ratings in `polls/{pollId}/ratings/{deviceId}`. Rules (`firestore.rules`) allow anyone to add a short answer (max 200 characters, optional mood 1–5) or one rating (1–5) per device, and to read them; nothing can be edited, and only the signed-in presenter can list all sessions or delete them.

## Files

- `index.html` – the deck (45 slides)
- `presenter.html` – presenter view
- `poll.html` – phone page for the polls
- `checklist.html` – phone version of the rubric self-check
- `css/deck.css`, `js/deck.js` – theme and deck engine
- `js/timer.js` – shared countdown timer
- `js/notes.js` – speaker notes
- `js/poll-screen.js`, `js/poll-common.js`, `js/firebase-config.js` – live polls
- `js/questions.js` – examiner question spinner
- `vendor/qrcode.js` – QR generator (MIT, Kazuhiko Arase)
