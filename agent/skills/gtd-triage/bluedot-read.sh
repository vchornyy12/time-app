#!/bin/bash
# Reads a saved Bluedot get_meeting result that was too large to return inline.
# The gtd-triage agent may run only this script (not jq or other shell
# commands), so it accepts only Claude Code tool-result files and runs fixed
# jq filters that print meeting fields, never raw file text.
# Usage: bluedot-read.sh summary <file>
#        bluedot-read.sh transcript <file> <from-seconds> <to-seconds>
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
usage() { echo "usage: $0 summary <file> | transcript <file> <from> <to>" >&2; exit 64; }
[ $# -ge 2 ] || usage
MODE="$1"
FILE="$(cd "$(dirname "$2")" 2>/dev/null && pwd -P)/$(basename "$2")" || usage
case "$FILE" in
  "$HOME"/.claude/projects/*/tool-results/mcp-*Bluedot*get_meeting*) ;;
  *) echo "refused: not a saved Bluedot get_meeting result: $2" >&2; exit 65 ;;
esac
[ -f "$FILE" ] && [ ! -L "$FILE" ] || { echo "refused: not a regular file" >&2; exit 65; }
case "$MODE" in
  summary) exec jq -f "$HERE/bluedot-summary.jq" "$FILE" ;;
  transcript)
    [ $# -eq 4 ] || usage
    [[ "$3" =~ ^[0-9]+$ && "$4" =~ ^[0-9]+$ ]] || usage
    exec jq -r -f "$HERE/bluedot-transcript.jq" --argjson from "$3" --argjson to "$4" "$FILE" ;;
  *) usage ;;
esac
