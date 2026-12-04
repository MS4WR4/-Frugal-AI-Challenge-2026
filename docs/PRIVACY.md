# Privacy and security notes

| Topic | Behaviour |
|---|---|
| Default processing | On the device. No account, no analytics, no tracker, no third-party script or font. |
| Stored locally | Preferences and the last 40 messages (IndexedDB `<namespace>-db`); optional model and embeddings (Cache Storage). History can be switched off; "Erase all local data" removes everything the module stored — and nothing belonging to the host. |
| Conversation memory | Used to resolve "it", "the previous one", "another example". It holds museum entry ids and the last intent only, in memory; it is rebuilt from the saved answers after a reload and reset by "New conversation". It is never sent anywhere. |
| Cloud (optional) | Off until the visitor ticks the consent box. Sends the current question, language, detail level and up to 4 entry ids. No history, no identifier. |
| Speech recognition | Browser feature. If the browser cannot recognise on-device, a disclosure is shown and consent is required before the microphone is used. The transcript is placed in the input for review. MUSE AI records nothing. |
| Read aloud | Browser speech synthesis; local voices are preferred when available. |
| API key | Server environment variable only. `/api/ai/health` returns a boolean, never the key or model. |
| Input limits | Question 500 characters; gateway body 4 kB; 4 evidence ids; output 2,500 characters; 8 s timeout. |
| Rendering | Plain text only. Source links: `http(s)` only, `rel="noopener noreferrer"`. |

## Known limitations

- Gateway rate limiting is in memory, per warm serverless instance: enough to slow a casual
  abuser, not a determined one. Add a platform-level limit for a public deployment.
- Browser speech recognition may send audio to the browser vendor; the module can only
  disclose this, not prevent it.
- Model files come from huggingface.co unless `modelBaseUrl` is set: that host then sees the
  visitor's IP address during the one-time download. Their integrity is not pinned by hash
  (the precomputed embeddings are SHA-256 checked).
- IndexedDB and Cache Storage can be evicted by the browser under storage pressure; the module
  detects it at the next status check and reports the pack as not installed.
