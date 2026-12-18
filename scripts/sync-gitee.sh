#!/usr/bin/env bash
set -euo pipefail

# Fetch commits only; never execute code from the source repository.
source_repository="${GITEE_REPOSITORY:-https://gitee.com/w1-1/auro-ui.git}"
source_heads="$(git ls-remote --heads "$source_repository" refs/heads/master refs/heads/next)"
target_heads="$(git ls-remote --heads origin refs/heads/master refs/heads/next)"

has_branch() {
  awk -v ref="refs/heads/$2" '$2 == ref { found = 1 } END { exit !found }' <<< "$1"
}

if ! has_branch "$source_heads" master; then
  echo '::error::The Gitee repository must contain a master branch.'
  exit 1
fi

source_refs=()
target_refs=()
branches=()
for branch in master next; do
  if has_branch "$source_heads" "$branch"; then
    branches+=("$branch")
    source_refs+=("+refs/heads/$branch:refs/remotes/gitee-sync/$branch")
    if has_branch "$target_heads" "$branch"; then
      target_refs+=("+refs/heads/$branch:refs/remotes/github-sync/$branch")
    fi
  else
    echo "Gitee has no $branch branch; the GitHub branch is unchanged."
  fi
done

git fetch --no-tags "$source_repository" "${source_refs[@]}"
if [ "${#target_refs[@]}" -gt 0 ]; then
  git fetch --no-tags origin "${target_refs[@]}"
fi

push_refs=()
for branch in "${branches[@]}"; do
  source_ref="refs/remotes/gitee-sync/$branch"
  if has_branch "$target_heads" "$branch"; then
    target_ref="refs/remotes/github-sync/$branch"
    if [ "$(git rev-parse "$source_ref")" = "$(git rev-parse "$target_ref")" ]; then
      echo "$branch is already up to date."
      continue
    fi
    if ! git merge-base --is-ancestor "$target_ref" "$source_ref"; then
      echo "::error::GitHub $branch has commits missing from Gitee. Merge them into Gitee before retrying."
      exit 1
    fi
  fi
  push_refs+=("$source_ref:refs/heads/$branch")
done

if [ "${#push_refs[@]}" -eq 0 ]; then
  echo 'No changes to sync.'
  exit 0
fi

# Update all selected branches together. A concurrent or protected-branch rejection
# fails the whole push; GitHub-only commits are never overwritten.
git push --atomic origin "${push_refs[@]}"
echo 'Gitee branches synced to GitHub.'
