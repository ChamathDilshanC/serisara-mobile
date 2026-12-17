# Quality gates

No code exists yet, so every gate is **Proposed** until the foundation is merged. Run them from the repository root before every push; CI will run the same commands.

| Gate | Command | Threshold |
| --- | --- | --- |
| Install | `npm ci` | Lockfile current |
| Types | `npm run typecheck` | No errors, strict |
| Lint | `npm run lint` | No errors or warnings |
| Format | `npm run format:check` | No differences |
| Tests | `npm test -- --coverage` | All pass |
| Secrets | Gitleaks on the full history | No finding |

A pull request merges only when every job passes on its latest commit.
