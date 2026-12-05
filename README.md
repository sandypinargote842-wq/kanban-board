# Kanban Board

A simple, dependency-free Kanban board in plain HTML, CSS and JavaScript. No build step, no backend — just open `index.html` in a browser.

## Features

- Three columns: **To Do**, **In Progress**, **Done**
- **Drag and drop** cards between columns
- Add, edit and delete cards
- Priority labels (low / medium / high) and due dates, with overdue highlighting
- Live search across card titles and descriptions
- Per-column card counts
- All data is saved in the browser with **localStorage** — your board survives reloads

## Usage

Open `index.html` directly, or serve it locally:

```bash
python3 -m http.server
```

Then visit http://localhost:8000

## How it works

Cards are stored as JSON under the `kanban-board-cards-v1` key in localStorage. A few sample cards are seeded on first run so you can try dragging right away.

## License

MIT — see [LICENSE](LICENSE).
