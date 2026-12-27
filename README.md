# PL Notice & Ekwiwalent (`pl-wypowiedzenie`)

A local-first, offline-capable calculator for Poland’s Labor Code (**Kodeks pracy**) employment notice periods (**Art. 34, 36, 36¹ KP**) and unused annual leave cash equivalent (**Ekwiwalent pieniężny za urlop, Art. 171 KP**). Built for desktop, tablet, and mobile browsers, with clean A4 PDF/print output and UTF-8 CSV export.

> **Region-locked (PL):** Designed specifically for Polish employment law (`2025–2026` statutory rules & coefficients). Beta release supports Polish (`pl`) and English (`en`), falling back to English for other primary languages. Directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/) · Source: [pl-wypowiedzenie](https://github.com/peterkuo/pl-wypowiedzenie).

## Features

- **Notice period & last working day (`Art. 30 § 2¹`, `Art. 34`, `Art. 36 KP`)**:
  - Automatic tenure calculation (`< 6 months` → 2 weeks ending Saturday; `6m–3y` → 1 month ending month-end; `>= 3y` → 3 months ending month-end).
  - Supreme Court (SN) threshold-crossing check when the notice period itself pushes total tenure past 6 months or 3 years.
  - Optional probation contract mode (`<= 2w` → 3 working days skipping Sundays & Polish public holidays including Wigilia; `< 3m` → 1 week; `3m` → 2 weeks) and employer 3-month shortening (`Art. 36¹ KP`).
- **Unused annual leave equivalent (`Art. 171 KP`, `MPiPS Regulation`)**:
  - Integer grosze arithmetic (`1 PLN = 100 gr`) with step-by-step daily rate, hourly rate (`/ 8h`), and gross ekwiwalent plus conservative net range estimate.
  - Automatic statutory coefficient lookup by termination date & FTE (`1/1`, `3/4`, `1/2`, `1/3`, `1/4`): `20.92` (2026), `20.75` (Feb–Dec 2025 post-Wigilia reform), `20.83` (Jan 2025).
- **100% Local & Print-ready**: Clean A4 calculation sheet via `@media print`, formula-safe UTF-8 CSV export, offline single-file HTML, zero server uploads.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/pl-wypowiedzenie/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have work in progress, reopen the app after finishing. Both modes can use their last complete copy offline. Clearing site data can remove cached versions.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online to cache the app.

Polish (`pl`) and English (`en`) are supported in this Beta release; other primary browser languages fall back to English. Language preference and current inputs are saved locally in your browser only.

## Version history

Open Help (?) and expand **Version history** while online. The three most recent older releases appear first. Choose **Open** to try a fixed version in a separate tab or **Download** to keep its standalone HTML. Each release has separate preferences. Your current tab and installed version stay in place.

On an authorized release, `node tools/publish.mjs` archives the previous published build and keeps the preview number. Verify the previous deployment first. To backfill a reviewed release, run `node tools/history.mjs <full-commit-id>` with its confirmed Git ID on the history of `origin/main`. Check the resulting `history/index.json`, matching HTML, license and isolated storage. Exclude unsafe versions in `tools/blocked-versions.json` and remove their files and index entries.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Check that origin/main reflects the last push. The first preview uses v001. Changes after a release use its next number. Starting the preview server also prepares the version and offline build. Repeat the preparation command after edits to regenerate the download without advancing the number. An unchanged published checkout keeps its original version.

Open [the preview](http://127.0.0.1:4173/). A different port can be passed as the last argument. After release authorization, use `node tools/publish.mjs` on clean main with the confirmed origin. Fill all 18 localized display names in `tools/directory-names.json` before publishing. Both Chinese entries need Chinese text. The initial test skips an entirely blank map. The publisher always checks the names before archiving or pushing and verifies the preview number against the remote. The publisher uses the sibling webapp-kit and webApps checkouts and authenticated GitHub CLI to verify the public deployment and update the shared directory. Retry the same command after fixing a failed sync. Check the live UI separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
