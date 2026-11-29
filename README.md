# StarDiveMeta

A fan consensus tier list for **MONGIL: STAR DIVE**. It combines the
published lists (Pocket Gamer, Kaiden, GameWith JP) into one board per
investment level and shows how much they disagree, plus a codes page
and weekly "what moved" notes. Fan-made; not affiliated with the game
or Netmarble.

## How it fits together

```
data/  (TOML: placements, sources, method, codes, notes, snapshots)
  │
  ├─ mongil-build validate   gates G1–G14 over the dataset
  ├─ mongil-build emit       → site/src/generated/*.json  (the contract)
  └─ mongil-build png        → site/public/img/generated/*.png
                                   │
site/  (Astro, static) ◄───────────┘  renders the JSON, ranks nothing
  └─ dist/  → Cloudflare Pages
```

| Path | What it is |
|---|---|
| `crates/mongil-core` | The method: scoring, tiers, codes rules. All ranking math lives here. |
| `crates/mongil-build` | The CLI: `validate`, `emit`, `png`, `snapshot`, `diff`, `harvest-diff`, `lane`, `tripwire`, `note`. |
| `crates/mongil-render` | PNG rendering of the official lists (resvg). |
| `site/src/types/contract` | TypeScript types generated from Rust (ts-rs). CI fails if they drift. |
| `site/` | The Astro site. No framework islands; ≤ 6 KB gzip JS per page. |
| `data/` | The dataset. Snapshots are immutable once committed (gate G9). |

## Quickstart

Needs the Rust toolchain in `rust-toolchain.toml`, Node 24+ and pnpm.

```sh
# 1. Check and test the Rust side
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace

# 2. Validate the data and generate the site inputs
cargo run -q -p mongil-build -- validate --data data --site site
cargo run -q -p mongil-build -- emit --data data --out site/src/generated
cargo run -q -p mongil-build -- png  --data data --out site/public/img/generated

# 3. Build and check the site
cd site
pnpm install
pnpm dev                 # local preview at http://localhost:4321
pnpm build && pnpm check && pnpm test
node scripts/check-dist.mjs --dist dist --data ../data
```

CI (`.github/workflows/ci.yml`) runs the same steps on every pull
request, plus the G9 snapshot-immutability check and a preview deploy.

## Site features worth knowing

- **Level toggle** (Low / High / Max): all three boards are static
  HTML; `<html data-level>` and CSS pick the one shown.
- **Evidence dialogs**: tap a character to see what each list says.
  Without JS the chip links to `/c/<slug>/`.
- **My roster** (`/roster/`): tap the characters you own; the boards
  below show only those. Saved in `localStorage` (`sdm.roster`), never
  sent anywhere.
- **Stale-data note**: if the last check is more than three days old
  when a page is viewed, a short note under the "last checked" line
  says how old it is.

## Docs

- `docs/PLAN-v1.md` — the plan, gates G1–G14, decisions.
- `docs/DESIGN.md` — the Starfield design and its tokens (`site/src/styles/tokens.css`).
- `docs/RUNBOOK.md` — the scheduled sweeps, health checks, and how data reaches the site.
- `docs/V1.1-CANDIDATES.md` — ideas queued after launch.
