# Scanalyzer user manual

## Purpose
The Scanalyzer reads a folder of sound files and measures each one. It groups the sounds by what they are.
You can browse them in 2D, 3D and 4D, examine them, cut them, convert them and rename them.

## Before you start
- You need a current browser. Folder writing works in Chrome or Edge.
- For the desktop application, you need Rust and Node.
- The audio stays on your computer unless you choose to send data.

## Start
1. Open the Scanalyzer from the Launch Pad, or open https://scanalyzer.like.audio/.
2. For development, run `npm install` and `npm run dev` in `Web_Front/`.
3. For the desktop, run `python3 Web_Front/desktop.py`.

## Scan your sounds
1. Select the **SCANALYZE** tab.
2. Select **Scan a New Directory...**.
3. Pick the folder.
4. Read the privacy text. Tick the box only if you want to contribute the analysis.
5. Wait until the scan ends.

## Try the demo
1. Select **Sample samples for sampling**.
2. Wait while the sample records load.

![Scanalyze tab with the demo loaded](../📸Shots/scanalyze.png)

## Look at the sounds
1. Select **3D**, **4D** or **2D** to see the sample cloud.
2. Drag to turn the 3D view.
3. Select **Examiner** and click a row to see a sound in detail.

![3D sample cloud](../📸Shots/cloud-3d.png)

![Examiner with a selected sample](../📸Shots/examiner.png)

## Use the footer
1. Use **Play** and **auto-play** to listen.
2. Use **Favorite** to mark a sample.
3. Use **Extract** to cut a region.
4. Use **Convert** to change the format.
5. Use **Rename** to build a rename script.

## The tabs
| Tab | Function |
|---|---|
| Scanalyze | Read a folder and measure files. |
| Song | Assay a song against the library. |
| Devices | Show bench devices and their controls. |
| 3D, 4D, 2D | Show the sample cloud. |
| Examiner | Table and detail of each sound. |
| Favorites, Extractor, Rename | Keep, cut and rename. |
| Groups | Group view, reached with `#groups`. |

## Troubleshooting
| Problem | Cause | Action |
|---|---|---|
| "WASM Engine Status" is not online | The WASM build is missing | Build `wasm_analyzer` with `wasm-pack`. |
| "Cloud Database: Offline" | No database answers | Continue. Local work does not need it. |
| Convert reports a worker error | The worker is down or the file is too large | Start the workers stack, or use a smaller file. |
| The 3D view shows a notice | WebGL failed | Use a browser with WebGL. |
| A file is skipped | It does not decode | Read the scan log. |

## Also in this repository
- `graphics_suite_rs`: a command and worker for OCR and vector drawing.
- `youtube_audio`: a worker that fetches audio from a link.
- `folder_scanner_rs` and `PROCESSORS.sidecar_tools`: batch tools.

WARNING: `merge_split_folders` moves files. Run it with `--dry-run` first.

## Limits
- A file longer than the analyzer limit gets only a preview record.
- A conversion job holds at most 32 MiB.
