<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Reuse EptEmDestaque for the EPT-to-secondary-school temporal insight so both comparison sections use the same official series and filter scope.
- GitHub API calls stay in src/lib/github.functions.ts and github.server.ts through the connector gateway; only public repository data may be returned, so credentials and private repository metadata never reach the browser.
