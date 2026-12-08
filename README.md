# Viva Presentation Preparation · FYP1 talk

Interactive web slides for the NMK30004 Final Year Project I weekly talk at FKTEN, Universiti Malaysia Perlis (9 December 2026).

**Live deck:** https://zamrizahir88.github.io/fyp1vivaprep/

## Presenting

| Key | Action |
| --- | --- |
| `→` `Space` `PageDown` (clicker) | Next step or slide |
| `←` `PageUp` | Back |
| `O` | Overview: jump to any slide |
| `F` | Fullscreen |
| `T` | Floating countdown timer (5 / 10 / 15 min) |
| `B` | Blackout screen |
| `C` | Hide the bottom bar |
| `H` | Help |

The bottom bar lights up the rubric criteria (A1–C6) each slide supports.

## Live polls (Firebase)

Two Mentimeter-style polls: slide 3 (viva fears) and the takeaway slide near the end.

1. Students scan the QR code and type an anonymous answer on `poll.html`.
2. Press **Start** for the countdown. Answers stay hidden and only the count shows.
3. When time is up the answers appear as bubbles. Click a bubble to highlight it, double-click to hide it.
4. **Word cloud** switches to a word-frequency view.
5. **New session** (click twice) creates a fresh poll with a new QR code. Use it before the real talk to clear test answers.

Data lives in Firestore project `fyp1vivaprep` under `polls/{pollId}/responses`. Rules (`firestore.rules`) allow anyone to add a short answer (max 200 characters) and read answers, with no edits or deletes from the browser. Old answers can be deleted in the Firebase console.

## Files

- `index.html` – the deck (60 slides)
- `poll.html` – phone page for poll answers
- `checklist.html` – phone version of the rubric self-check
- `css/deck.css`, `js/deck.js` – theme and deck engine
- `js/poll-screen.js`, `js/poll-common.js`, `js/firebase-config.js` – live poll
- `js/questions.js` – examiner question spinner
- `vendor/qrcode.js` – QR generator (MIT, Kazuhiko Arase)
