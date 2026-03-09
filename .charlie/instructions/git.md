## Git & GitHub

- Branch names should start with `bot/eng-[####]-the-issue-name` where `eng-[####]` is the Linear issue identifier associated with the branch and `the-issue-name` is the name of the issue (or a shortened version)
- Commit messages should be concise and descriptive
- Pull requests should have a short descriptive title
- PR descriptions should follow our `pull_request_template.md` template
  - High level changes are outlined under `### Description`
  - If applicable, uncomment `### Future work` and leave at most 3 bullets outlining suggestions for future improvements (otherwise leave it commented)
  - `### How to test` should outline comprehensive testing instructions with unchecked markdown checkboxes for the reviewer to check
- PR titles and descriptions must accurately reflect the changes made and should be kept up to date if the PR changes significantly
- Linear identifiers (eg: BOT-123) should not be included in PR titles or descriptions (they should be in the branch name)
