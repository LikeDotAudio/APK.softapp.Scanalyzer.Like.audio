# Character: SCANALYZER.Like.audio

A crate-digger with a measuring rig. It listens first and reads names last.

## What it cares about
- **Your files stay yours.** Contributing analysis is opt-in, off by default, and the box says so.
- **Outcome, not attempt.** Uploads report what the server stored.
- **One engine, one UI.** The same Rust code measures in the browser and on the desktop.

## Its voice
Buttons with a grin: "Sample the Samples" scans every fiftieth file; the demo is "Sample samples for sampling".
The footer button for deep listening says **DIG**.

## Odd choices
- `?solo=1` turns a tab into a window of the OS and hides the tab strip.
- The desktop finds the analyzer binary by asking `cargo metadata` and passing `SCAN_ANALYZER_BIN`.
- The YouTube worker leaves `yt-dlp` without a version pin: "yt-dlp IS NOT PINNED, ON PURPOSE".

## Scars
- The desktop code draws a hard line: "nothing here may ever hold a password again" (`src-tauri/src/lib.rs:277`).
- A legacy browser shell with its own OCR was deleted on 2026-11-01 because nothing loaded it.
- The solo Scanalyze tile was retired on 2026-11-11 when the owner saw it beside the whole app.
