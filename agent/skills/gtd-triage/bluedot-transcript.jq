# Compacts a saved Bluedot get_meeting result (word-level transcription) into
# one line per speaker turn: "[mm:ss] Speaker: text". Used by the gtd-triage
# skill when get_meeting is too large to return inline.
# Usage: jq -r -f bluedot-transcript.jq --argjson from 0 --argjson to 1200 <file>
#   from/to are seconds from the start of the meeting.
def mmss: "\(. / 60 | floor):\(. % 60 | tostring | if length < 2 then "0" + . else . end)";
reduce (.transcription // [])[] as $w ([];
  if length > 0 and .[-1].s == $w.speakerTag then .[-1].t += " " + $w.text
  else . + [{s: $w.speakerTag, at: ($w.start | floor), t: $w.text}] end)
| .[] | select(.at >= $from and .at < $to)
| "[\(.at | mmss)] \(.s): \(.t)"
