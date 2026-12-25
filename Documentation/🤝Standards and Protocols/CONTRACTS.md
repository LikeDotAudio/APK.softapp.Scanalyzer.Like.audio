# Contracts: SCANALYZER.Like.audio

## App screen contract
| Contract | Where |
|---|---|
| Tabs `scanalyze, song, devices, cloud, faceball, stats, groups, examiner, favorites, extractor, rename`, as `#<tab>` | `Web_Front/src/App.tsx:42` |
| `?solo=1#/<tab>` draws one screen; `postMessage {apkos:'scanalyzer', action:'open'|'ready'|'pick'}` | `Web_Front/src/soloWindow.ts` |
| `describe()`: inputs, outputs, controls, problem codes | `Web_Front/src/apkSoftapp.ts` (`describeScanalyzer`) |
| Viewer host protocol `viz.like.audio/host@1` (`ready`, `pick`, `select`, `view`) | `Web_Front/src/vizHost.tsx:26`, `:59-69` |

## HTTP
| Route | Behaviour | Where |
|---|---|---|
| `GET api/db_status.php` | `{status, records}`; 500 `{status:'offline', error}` | `Web_Front/public/api/db_status.php` |
| `GET api/get_peaks.php` | JSON array of stored records | `public/api/get_peaks.php` |
| `POST api/upload_peak.php` | JSON array; `X-Upload-Token` checked; `GET ?columns` gives `upload_columns.json`; 400/401/405 | `public/api/upload_peak.php` |
| `GET /api/os/captures/peak[?all=1]` | Bench recordings as `.PEAK`-shaped records; absent on the public site | `src/recordings.ts:20-36` |
| `/api/files/sample_conversion/<job>/<name>` | Conversion file store | `src/sampleConversionJob.ts:167` |
| `GET /api/devices` | the bench device list | `Web_Front/src/devices.ts:122`, `:435` |
| `POST /api/device/command` `{topic, value}` | one command to a device | `src/devices.ts:123`, `:494-497` |
| `GET`, `POST {}` `/api/discovery/sweep` | read or start a discovery sweep | `src/devices.ts:124`, `:470-479` |
| `GET [/APK:OS]/system/trees/Discovered.json` | snapshot when there is no bench server | `src/devices.ts:125` |

PHP settings: `SCAN_DB_HOST`, `_PORT`, `_NAME`, `_USER`, `_PASS`, `SCAN_UPLOAD_TOKEN`, `SCAN_ALLOWED_ORIGINS` (`public/api/db.php`).

## Bus
| Use | Topics | Where |
|---|---|---|
| Convert | `APK.audio/System/Protocols/sample_conversion/{outgoing/job, incoming/result, incoming/state}` | `sampleConversionJob.ts:66` |
| YouTube audio worker | token `youtube_audio`: job `{job_id, op:'fetch', url}`; result `{url,title,uploader,duration_s,video_id,webpage_url,ext,content_type,bytes}` | `youtube_audio/worker/youtube_job.py` |
| Graphics suite worker | token `graphics_suite`: job `{job_id, op: ocr|vectorize, filename, content_b64, threshold, psm, whitelist}` | `graphics_suite_rs/SRC/src/lib.rs:44` |

YouTube worker problem codes: `bad_input`, `youtube_audio_refused_link`, `youtube_audio_failed`, `youtube_audio_store_refused` (`youtube_job.py:42-45`).
Its settings: `youtube_audio/config.ini` (allowed hosts, size and time limits, file store).

## Desktop (Tauri v2) commands
`survey_directory`, `open_sidecars`, `read_audio_bytes`, `extractor_detect`, `extractor_slice_wav`,
`extractor_analyze_chunk`, `sync_to_db`, `start_analysis`, `open_peak_file`, `read_peak_page`,
`close_peak_file`, `open_manifest`, `backfill_previews`, `read_root_text`, `write_root_text`,
`build_manifest`, `read_full_record` (`src-tauri/src/lib.rs`). Events `analyzer-batch`, `analyzer-progress`, `analyzer-error`, `analyzer-finished`.
Environment: `SCAN_DB_URL`, `SCAN_ANALYZER_BIN` (`lib.rs:279-289`).

## Command tools
`graphics_suite_rs/lib/main.rs`: `serve --host 127.0.0.1 --port 26303 --static-dir --scan-root --inventory` and other subcommands;
routes `/api/inventory`, `/api/catalog`, `/api/ocr`, `/api/analyze-image`, `/api/to-svg`, `/api/photo-id`,
`/api/word-analyze`, `/api/benchmark-sorts`, `/api/docx-parse`, `/api/dxf-parse`, `/api/dxf-render` (needs Python `ezdxf`),
`/api/face-match` `{hash1, hash2}` (`lib/server.rs:80-262`). `/api/ocr` takes `?psm=&whitelist=`.
Subcommands: `serve` (`--static-dir`, `--scan-root` required, `--inventory` optional), `index-sort`, `ocr`, `analyze-image`,
`to-svg`, `photo-id`, `word-analyze`, `benchmark-sorts`, `run-all` (`lib/main.rs:47-122`).
OCR settings: `APK_OCR_TESSERACT` (default `tesseract`), `APK_OCR_LANG` (default `eng`) (`lib/ocr.rs:142-143`).
`folder_scanner_rs`: `apkaudio_folder_scanner <TARGET_DIR> <CATALOG_JSON>` (both required).

## Worker configuration

| File | Keys |
|---|---|
| `youtube_audio/worker/config.ini` `[youtube_audio]` | `raise`, `enabled`, `allowed_hosts`, `max_job_bytes`, `max_url_chars`, `audio_format`, `max_duration_s`, `max_audio_bytes`, `fetch_timeout_s`, `work_dir`, `file_store_origin`, `file_store_path` (`/api/files/youtube_audio/`), `put_timeout_s` |
| `graphics_suite_rs/SRC/config.ini` `[graphics_suite]` | `raise`, `enabled`, `max_job_bytes`, `max_side_px`, `max_result_bytes` |

The worker compose files set `MQTT_HOST` and `MQTT_PORT` from `APK_WORKER_MQTT_HOST` (default `broker`) and `APK_WORKER_MQTT_PORT` (1883),
and pass `APK_MQTT_USERNAME`, `APK_MQTT_PASSWORD`, `APK_NODE`, `APK_IMAGE_REV`, `APK_POD`.
The YouTube worker finds the runner library by `APK_PLUGIN_RUNNER_PATH` (`apk_worker_youtube_audio.py:47`).

## Build and developer tools

| Tool or variable | Contract |
|---|---|
| `TAURI_ENV_PLATFORM`, `APK_BUNDLE_VIZ` | either one copies the built viewers into `dist/viz/` (`Web_Front/vite.config.ts:18-30`) |
| `scripts/gen-ucs-index.mjs [ucsDir] [--check]`, `gen-ucs-synonyms.mjs [ucsDir]` | UCS folder from the argument, else `UCS_DIR`, else `DATATYPE.soundfx.UCS` |
| `tools/cdp.mjs` | Chrome at `APK_CHROME`, default `/usr/bin/google-chrome` |
| `tools/api/describe_db.py` | needs `SCAN_DB_USER`, `SCAN_DB_PASS`, `SCAN_DB_NAME`; `SCAN_DB_HOST` optional (`describe_db.py:12-22`) |

## File formats
| Format | Where |
|---|---|
| `.PEAK` `analyzer-peak` 1.1.0 | `PROCESSOR.SampleAnalyzer/SRC/core/schema/peak.schema.json` |
| `sample_cloud_manifest.json` version 1 | `src/manifest.ts:10-11` |
| `scanalyzer-suite` v1 | `SUITE/suite.json` |
| Song assay JSON and performance schema | `src/perfSchema.json`, `lensPeakSidecarSchema.json`, `lensPerfExportSchema.json` |
| Database tables | `Docker/schema.scanalyzer.mariadb.sql` |

## Stored in the browser
| Store | Name | Where (`Web_Front/src/`) |
|---|---|---|
| localStorage | `scanalyzer_cloud_share` | `cloudShare.ts:15` |
| localStorage | `scan_upload_token` (sent as `X-Upload-Token`) | `peakUpload.ts:68-72` |
| localStorage | `scanalyzer_favorites_v1` (mirror of `favorites.json`) | `favorites.ts:6,11` |
| localStorage | `scanalyzer_rename_subfolders`, `_prepend`, `_append` (JSON) | `components/RenameTab/RenameTab.tsx:41-43` |
| localStorage | `scanalyzer_recent_dir` (desktop) | `components/ScanalyzeTab/TauriScan.tsx:270` |
| localStorage | `scanalyzer_last_folder`, `scanalyzer_audio_root` | `audioLinking.ts:25,201` |
| localStorage | `scanalyzer_examiner_cols_v4`, `scanalyzer_examiner_colw_v1` | `components/ExaminerTab/ExaminerTab.tsx:52-54` |
| localStorage | `scanalyzer_examiner_layers_v2` (reads `_v1` once) | `components/examiner/layers/registry.ts:62-63` |
| localStorage | prefixes `scanalyzer_cloud_v3_`, `scanalyzer_faceball_v2_`, `scanalyzer_2d_v1_` | `cloudRecords.ts:164`, `faceRecords.ts:68`, `StatsTab.tsx:26` |
| IndexedDB | `ScanalyzerDB` 1, store `handles`, key `audioDir` | `audioLinking.ts:40-95` |
| Cache | `scanalyzer-v1` (production web only, not in the desktop app) | `public/sw.js`, `main.tsx` |

## Deploy
`Docker/dist.Dockerfile` (stage `dist`); `Docker/check.sh` (tests, `tsc -b`, lint, cargo tests, `php -l`);
`Docker/docker-compose.yml` runs `Scanalyzer-API` (php-fpm, port 9000 not published).

## Frame messages (`{apkos:'scanalyzer', …}`)
| Direction | Message | Where (`Web_Front/src/`) |
|---|---|---|
| to parent | `{action:'open', tab, name}`, `{action:'ready', tab}`; target origin is the page's own | `soloWindow.ts:39-68` |
| from parent | `{action:'pick', name}` | `soloWindow.ts:58-63` |
| from parent | `{action:'puck', unit:{six axes}, moving}` | `spaceMouse.ts:481-509` |
| from parent | `{action:'puck-status', state, frame, host, senseConfirmed, pacing}` | `spaceMouse.ts:511-553` |

Viewer protocol (`vizHost.tsx:26,59-69`): the host sends `data {records, schema, title}`, `select {ids, pulse}` and `fly {x,y,z,yaw,pitch,roll}`; the viewer sends `ready`, `pick {id, index}`, `select {ids, reason}`, `view {view}`.
Viewer location: `?viz=<url>` wins; then the dev server copy, the bundled or relative `dist/`, and `apk.audio` (`vizBase.ts`).

## HTTP and file-store details
| Contract | Value | Where |
|---|---|---|
| Upload answer | `{status:'success', stored, skipped, received, inserted}`; a failed database write is 500 `{error, type, line}` | `Web_Front/public/api/upload_peak.php` |
| Upload columns | format `scanalyzer-upload-columns` 1; 3 UCS alternatives are kept | `public/api/upload_columns.json` |
| Upload size | 250 records in one POST; PHP `post_max_size` 64M | `src/peakUpload.ts`, `Docker/Dockerfile` |
| `get_peaks.php` errors | `{error, line}` with HTTP 200 | `public/api/get_peaks.php` |
| CORS | `tauri://localhost`, `http(s)://tauri.localhost` and `SCAN_ALLOWED_ORIGINS`; never `*` | `public/api/db.php` |
| Desktop corpus host | `https://scanalyzer.like.audio` (read and upload) | `ScanalyzeTab.tsx:304,421`, `appLibrary.ts:239` |
| Demo pack | `SampleSamplesForSampling/{samples.PEAK, manifest.json}` | `src/appLibrary.ts:144-157` |
| Bus helper | page loads `/FrontEnd/shared/apk-bus.js`; client id `scanalyzer-<hex>` | `src/busLink.ts` |
| Conversion job | `{job_id, filename, content_b64 \| source_url+result_url, target_format (WAV, FLAC), target_channels, target_sample_rate, target_bit_depth}`; 32 MiB limit | `src/sampleConversionJob.ts` |
| Recordings | `{records[], span}`; `metadata.source:'recording'`; numbers under `recording.*` | `src/recordings.ts` |

## Workers
| Contract | YouTube audio | Graphics suite |
|---|---|---|
| Container / image | `Worker-YOUTUBE_AUDIO`, `worker-youtube-audio:local` | `Worker-GRAPHICS_SUITE`, `worker-graphics-suite:local` |
| Telemetry port | 8243 | 8231 |
| Answer | `{schema:1, job_id, tool:'SCANALYZER.youtube_audio', ok, result, error, elapsed_ms}`; a failure adds `problem` | `{job_id, tool:'SCANALYZER.Like.audio/graphics_suite_rs', op, ok, result, error, elapsed_ms}` |
| Limits | allowed hosts, 3600 s, 120 MiB, URL 2048 characters; 4 jobs wait, then `device_busy` | job 32 MiB, image side 8192 px, result 32 MiB; `threshold` 0-255 (128), `psm` 0-13 |
| Files | `PUT http://Storage-Portal/api/files/youtube_audio/<job_id>.<ext>`; `APK_YOUTUBE_AUDIO_WORK_DIR` overrides `work_dir` | none; `vectorize` answers the SVG, `<stem>.svg` |
| Build | SDK `sdk-v2.5` at a pinned commit; `yt-dlp`, `deno`, `paho-mqtt` 2.1.0 | context is the monorepo root |

## Files in a scanned folder
| File | Writer |
|---|---|
| `<stem>.PEAK` beside each audio file | analyzer; desktop `read_full_record`, `backfill_previews` |
| `sample_cloud_data.PEAK` | analyzer; read by desktop `open_peak_file` and `sync_to_db` |
| `sample_cloud_manifest.json` | analyzer, `src/manifest.ts`, desktop `build_manifest` |
| `favorites.json` | the app (`src/favorites.ts:6`) |
| `rename_samples.{sh,ps1,py}` (download), `rename_errors.log` (written by the script) | `src/renameScript.ts:31,101,109-111` |
| Downloads `<song>.song-assay.json`, `<song>.metrics.csv`, `lyrics.lrc` or `lyrics.txt` | `components/SongTab/` |
| `<file>.exif.json`, `<file>.meta.json`, `<image>.ocr.json`, `<image>.svg` | `PROCESSORS.sidecar_tools/` |

## Command lines and desktop
| Tool | Arguments |
|---|---|
| `merge_split_folders.py` | `pattern target [--inner] [--dry-run]` |
| `ocr_sidecar.py` | `TARGET_DIR` |
| `sidecar_generator.py`, `svg_vectorizer.py` | one folder argument |
| `folder_scanner_rs` | skips `.exif.json`, `.meta.json`, `.ocr.json` and its own output (`src/main.rs:35`) |
| `Web_Front/desktop.py` | builds `oa_sample_analyzer`, sets `SCAN_ANALYZER_BIN` and `WEBKIT_DISABLE_DMABUF_RENDERER=1`, runs `npm run tauri dev` |
| Tauri | identifier `audio.like.scanalyzer`, dev URL port 5173, asset protocol scope `**` and `$HOME/**`, no content security policy (`src-tauri/tauri.conf.json`) |

## Audit coverage
Read in full (some without comment lines): `Web_Front/public/api/{db, db_status, get_peaks, upload_peak}.php`, `upload_columns.json`, `public/sw.js`,
`src/{main.tsx, busLink, soloWindow, sampleConversionJob, youtubeAudioJob, recordings, manifest, vizBase, vizHost.tsx, peakUpload, cloudShare}`,
`vite.config.ts`, `package.json`, `desktop.py`, `src-tauri/{tauri.conf.json, capabilities/default.json}`, `display.json` (both), `graphics_suite_rs/display.json`,
`graphics_suite_rs/SRC/{agent.toml, config.ini, src/bin}`, `graphics_suite_rs/Docker/docker-compose.yml`, `youtube_audio/{worker/*, Docker/*}`, `Docker/{schema.scanalyzer.mariadb.sql, dist.Dockerfile, Dockerfile}`.
Read in part or by pattern search only: `Docker/{docker-compose.yml, check.sh}`, `graphics_suite_rs/SRC/src/lib.rs` (tests not read), `graphics_suite_rs/lib/{main.rs, server.rs}`,
`src-tauri/src/lib.rs`, `src/{App.tsx, audioLinking, devices, spaceMouse, appLibrary, renameScript, favorites}`, the `components/` tree (storage, network and download lines only),
`folder_scanner_rs/src/main.rs`, `PROCESSORS.sidecar_tools/` (argument and output lines), `SUITE/suite.json` (head).
Not read: the other `Web_Front/src/` modules (examiner drawing, song analysis, UCS data, styles), `wasm_analyzer/`, `wasm_extractor/`, `Web_Front/{test, scripts, tools}/`,
the other `graphics_suite_rs/lib/` files, `graphics_suite_rs/SRC/src/self_test.rs`, `graphics_suite_rs/Docker/Dockerfile`, `youtube_audio/tests/`, the stage `README.md` files, the root `README.md` (59 KB),
the demo-pack data, lock files, `Documentation/` other than this file. `src/perfSchema.json` and the two lens schemas were not opened.
The nested repositories `Crawler.Like.Audio` and `SCANNER.Scanalyze` have their own contract files. A contract kept only in the unread files can be missing here.

