# DX-Workflow Roadmap

## Ideas

### /project-sync skill
Create a general-purpose skill for syncing arbitrary projects to the keesup-testing Bitbucket repo. Unlike `/bb-sync` (which is scoped to `~/.claude` and opencode-tools), this would accept a project path as an argument, rsync it into keesup-testing under the project name, and handle commit + PR creation automatically.
