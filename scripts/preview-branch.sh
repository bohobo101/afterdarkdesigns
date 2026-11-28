#!/usr/bin/env bash
# Preview a branch of the site locally.
# Usage: npm run preview:branch            (uses the default branch below)
#        npm run preview:branch -- my-branch
set -e
BRANCH="${1:-claude/project-thread-nd1g6b}"
git fetch origin
git checkout "$BRANCH"
git pull
npm run build:site
firebase serve --only hosting
