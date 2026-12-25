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
`build_manifest`, `read_full_record` (`src-tauri/src/lib.rs`). Events `analyzer-batch`, `analyzer-progress`.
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
`scanalyzer_cloud_share` (`cloudShare.ts:15`), `scanalyzer_rename_*`, `scanalyzer_recent_dir`, favorites and Examiner columns.
Service worker cache `scanalyzer-v1` (`public/sw.js`).

## Deploy
`Docker/dist.Dockerfile` (stage `dist`); `Docker/check.sh` (tests, `tsc -b`, lint, cargo tests, `php -l`);
`Docker/docker-compose.yml` runs `Scanalyzer-API` (php-fpm, port 9000 not published).
