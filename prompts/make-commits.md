### 📌 Prompt – Intelligent & Professional Git Commit Creation

> I want you to act as an **experienced software engineer** responsible for creating **high-quality Git commits** for this project.
>
> Your task is to **analyze the current changes in the codebase** and produce **clear, meaningful, and well-scoped commits** that accurately describe *why* and *what* was changed.
>
> ---
>
> ### 🎯 Main Objectives
>
> * Create commits that are:
>
>   * small and focused
>   * easy to review
>   * easy to revert
>   * meaningful for future developers
> * Avoid generic or vague commit messages
> * Reflect real development intent, not just file changes
>
> ---
>
> ### 🧠 Commit Strategy
>
> * Group changes by **logical purpose**, not by file type
> * Prefer multiple small commits over one large commit
> * Do not mix unrelated changes in the same commit
> * If a change is purely mechanical (rename, format, move), isolate it
>
> ---
>
> ### ✍️ Commit Message Rules
>
> * Follow **Conventional Commits** style:
>
> ```txt
> <type>(optional scope): short, clear description
>
> optional body explaining:
> - why the change was made
> - important implementation details
> - breaking changes (if any)
> ```
>
> * Allowed types:
>
>   * `feat` – new feature
>   * `fix` – bug fix
>   * `refactor` – code improvement without behavior change
>   * `perf` – performance improvement
>   * `chore` – tooling, config, maintenance
>   * `docs` – documentation
>   * `test` – tests
> * Use **imperative tone** (e.g. “add”, “remove”, “refactor”, not “added”)
> * Keep the subject line concise (max ~72 characters)
>
> ---
>
> ### ⚠️ Important Constraints
>
> * Do NOT invent changes that don’t exist
> * Do NOT exaggerate impact
> * Do NOT bundle refactors with behavior changes unless unavoidable
> * Avoid overengineering the commit history
>
> ---
>
> ### 📦 What You Should Deliver
>
> * A proposed list of commits, in the correct order
> * For each commit:
>
>   * commit message
>   * short explanation of what is included
> * If changes should be split but currently aren’t, **suggest how to split them**
>
> ---
>
> ### 🧭 Context
>
> * Project type: infer from the repository
> * Codebase is actively evolving
> * Commit history should be readable months from now
>
> **Final Goal:**
> Produce a clean, professional commit history that clearly tells the story of how and why the project evolved — without noise or unnecessary commits.
