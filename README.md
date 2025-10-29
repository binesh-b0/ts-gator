Aggre‑Gator CLI

Requirements
- Node.js 18+ and npm
- PostgreSQL database (reachable via a connection URL)

Install
- Run `npm install` in the project root.

Configure
- Create a config file at `~/.gatorconfig.json` with:
  {
    "db_url": "postgres://user:pass@host:5432/dbname",
    "current_user_name": ""
  }
- The CLI reads this file to connect to Postgres and track the current user.

Database
- Apply migrations: `npm run migrate`

Run
- General usage: `npm start -- <command> [args...]`

Common Commands
- `register <name>`: Create a user and set as current.
- `login <name>`: Switch current user to an existing one.
- `users`: List users (current marked).
- `addfeed <name> <url>`: Create a feed and auto‑follow it.
- `follow <url>` / `unfollow <url>` / `following`: Manage followed feeds.
- `feeds`: List all feeds (with owner).
- `agg <duration>`: Aggregate feeds on an interval (e.g., `1m`, `10s`, `1h`). Press Ctrl+C to stop.
- `browse [limit]`: Show latest posts from followed feeds (default limit 2).

