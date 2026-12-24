# Contributing to Serisara - සැරිසරා mobile

The full policy is in [AGENTS.md](AGENTS.md) and the main repository's `AGENTS.md`. This page is the short working guide.

1. Set your identity for this repository only: `git config --local user.name` and `user.email`.
2. Update `main` with `git pull --ff-only`, then create `<type>/<kebab-case-name>`.
3. Make the change with tests, file headers and TSDoc. Follow the [coding standards](docs/CODING_STANDARDS.md) and the [design system](docs/DESIGN_SYSTEM.md).
4. Update the affected documents, the status table in the README and [CHANGELOG.md](CHANGELOG.md) in the same branch.
5. Run the [quality gates](docs/QUALITY_GATES.md).
6. Stage explicit paths and commit, for example `feat(home): add place carousel`.
7. Open a pull request against `main`. For a screen, add screenshots only if you took them, and name the platform. When a screen looks different, run `npm run screens` in the same branch, so that the [gallery](SCREENS.md) stays true.
8. Merge with a merge commit once CI passes: `gh pr merge <n> --merge --delete-branch=false`. Never delete the branch.
9. Bump the pointer in the main repository.

Never put keys, tokens, personal data or exact user locations in issues, commits or logs.
