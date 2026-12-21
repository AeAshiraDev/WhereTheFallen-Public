# Where the Fallen language packs
- English is the default and fallback. Keys in en.json are original UI strings.
- Edit only the values in th.json. Keep placeholders like {n}. Save as UTF-8 JSON, with no HTML.
- Add a language by copying en.json to <id>.json and adding its id and display label to languages.json (e.g. {"id":"ja","label":"日本語"}).
- Missing lines fall back to English. Reload the page after editing; no client rebuild is needed.