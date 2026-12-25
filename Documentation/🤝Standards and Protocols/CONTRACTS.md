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
`/api/word-analyze`, `/api/benchmark-sorts`, `/api/docx-parse`.
`folder_scanner_rs`: `apkaudio_folder_scanner <TARGET_DIR> <CATALOG_JSON>` (both required).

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
