#!/bin/bash
# puts whatever is in out/ on this phone's results branch, without touching the files being tested. usage: keep.sh name "message"
export GIT_INDEX_FILE=$PWD/.git/index-results; rm -f "$GIT_INDEX_FILE"
git config user.name Claude; git config user.email noreply@anthropic.com
git add -f out && T=$(git write-tree) && C=$(git commit-tree "$T" -m "$2") && git push -qf origin "$C:refs/heads/iphone-results-$1"
