<p align="center"><img src="assets/auren-logo.png" alt="Auren logo" width="96"></p>

# Auren: Bookmark Sync Platform

> **Auren — your bookmarks, everywhere.** One bookmarks bar, kept in sync across all your browsers.

**[▶ Live Demo](https://aurenapp.vercel.app/)** (no sign-in needed; it runs on sample data) · **[Chrome Web Store](https://chromewebstore.google.com/detail/cecnkiolkhijadiboliheepngkljkfhc)**

> **About this repository.** Auren is a personal project that I plan to commercialize, so its source code and the way its synchronization works are private. This page shows the product, the technology behind it and the engineering problems it has to solve.

![Chrome bookmarks bar mirrored on the Auren site](assets/browser-and-site.png)

## Project Overview

Browser bookmarks live in one browser profile. People who use several browsers or computers end up with bars that drift apart, and a browser's built-in sync only works inside that browser's own ecosystem.

Auren keeps a bookmarks bar in the cloud. A **Chrome extension** mirrors the browser's real bookmarks bar to it in both directions, and a **web app** lets you view and edit the same bars from anywhere. A change made in the browser shows up on the site; a change made on the site is applied to the real browser bookmarks.

The hard part is not storing bookmarks. It is keeping two independently editable trees consistent when either side can change at any time, go offline, or be edited while the other side is away.

## Screenshots

**Three ways to view a bar:** Bar, Grid and List.

| Grid | List |
|---|---|
| ![Grid view](assets/view-grid.png) | ![List view](assets/view-list.png) |

**Editing from the site.** Changes made here are delivered to the browser.

| Bar menu | Bookmark menu |
|---|---|
| ![Bar menu: switch browser bar, add, rename, duplicate, download, delete, colors](assets/bar-menu.png) | ![Bookmark menu: copy URL, open, edit, add, delete](assets/item-menu.png) |

**Adding a bar.** More bars can be added at any time, empty or imported from an HTML bookmarks file.

![Add new bar: empty or imported from HTML](assets/add-bar-dialog.png)

**The Chrome extension.** Its popup searches your bookmarks without opening the site.

| On the Chrome Web Store | Search from the extension popup |
|---|---|
| ![Auren on the Chrome Web Store](assets/chrome-web-store.png) | ![Extension popup searching bookmarks](assets/extension-popup-search.png) |

## Key Features

- **Two-way sync** between the browser bookmarks bar and the cloud copy (create, rename, move, delete).
- **Multiple bars, multiple browsers.** One bar can be linked to one or more browsers.
- **Conflict detection instead of silent overwrite.** If both sides changed while they were apart, the user chooses: keep the browser's version, keep Auren's, or keep both.
- **Live preview of the browser bar** on the site, with search, bar/grid/list views and one-click switching of the linked bar.
- **HTML import** of existing bookmark files, and a guided in-app tour.
- **Account deletion and data isolation** enforced in the database (row-level security), not only in the UI.
- **Lightweight by design.** The extension does no polling while idle.

## Technology Stack

| Layer | Technology |
|---|---|
| Web app | Vanilla JavaScript, HTML, CSS (no framework), deployed on Vercel |
| Browser extension | Chrome Manifest V3, background service worker |
| Backend | Supabase: PostgreSQL, Auth, Realtime |
| Server logic | PL/pgSQL functions and row-level security policies |
| Schema management | 70+ versioned SQL migrations |
| Tests | Node.js built-in test runner (`node:test`) plus SQL assertion scripts |

```
 ┌──────────────┐        ┌───────────────────────┐        ┌───────────────────────┐
 │   Web app    │ ◄────► │ Supabase (PostgreSQL) │ ◄────► │ Chrome extension (MV3)│
 │   (Vercel)   │        │                       │        │    bookmarks bar      │
 └──────────────┘        └───────────────────────┘        └───────────────────────┘
```

## Engineering Challenges

- **Echo loops.** Applying a site change to the browser fires the same events as a person's edit. Without care, one change would travel back and forth forever.
- **A service worker that sleeps.** Manifest V3 workers can be stopped at any moment, even halfway through a change. Nothing can be lost or applied twice.
- **Unreliable networks.** A change can be applied while its confirmation is lost on the way back, so repeating it has to be safe.
- **Several browsers on one bar.** Two browsers that each try to "repair" the same bar can undo each other's work and multiply bookmarks.
- **Long offline periods.** Both sides can change while they are apart, and silently overwriting one of them is not acceptable.

How each one was solved is not published here, but I am happy to walk through it in a conversation.

## Testing

- More than 120 extension tests and 20 site tests with Node's built-in runner.
- SQL scripts that check the database structure, the permissions (row-level security) and the imports.
- Each sync bug fix starts with a test that reproduces the problem.

## Code Sample

[`retry-alarm.js`](snippets/retry-alarm.js) and its [test](snippets/retry-alarm.test.js): a one-shot retry that survives a sleeping service worker. A simplified illustration, not the production code.

## Author

**Ianca de Oliveira**, the developer behind Auren.

- GitHub: [@iancadeoliveira](https://github.com/iancadeoliveira)
- LinkedIn: [linkedin.com/in/iancadeoliveiraf](https://www.linkedin.com/in/iancadeoliveiraf/)

## License

Copyright (c) 2026 Ianca de Oliveira. All rights reserved. The text and images in this repository may be viewed for evaluation purposes; any other use requires written permission.
