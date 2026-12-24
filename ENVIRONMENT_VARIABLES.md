# GitaClarity AI — Environment Variables & Bindings Reference (v7.0)

*Zero external AI API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `LLM_API_KEY`) are used or accepted.*

## Frontend Build-Time Variables (Vite)
| Variable | Required | Value / Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Optional (falls back to on-device mode when unset) | `https://gitaclarity-api.uttombarmon45.workers.dev` |

## Backend Worker (`worker/wrangler.toml`)
| Name | Type | Notes |
| --- | --- | --- |
| `DB` | D1 Binding | `gitaclarity-prod` (`a4c0caef-2099-47a8-a817-bbb31da34850`) |
| `AUDIO_BUCKET` | R2 Binding | `gitaclarity-assets` (`120` read-only MP3 tracks) |
| `ALLOWED_ORIGINS` | Var | Strict comma-separated CORS allowlist (no wildcard `*`) |
| `RATE_LIMIT_MAX_REPORTS` | Var | Default `"10"` |
| `RATE_LIMIT_WINDOW_SECONDS` | Var | Default `"600"` |
| `RATE_LIMIT_MAX_ASK` | Optional Var | Default `"30"` per window |

## Local CLI / CI Deployment Secret (Never Commit)
| Variable | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Required for `npx wrangler deploy` of `gitaclarity-api` |
