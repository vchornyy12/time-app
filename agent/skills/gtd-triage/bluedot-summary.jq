# Summary part of a saved Bluedot get_meeting result, without the transcript:
# meeting fields, the Bluedot summary, who spoke (words per speaker), and who
# recorded it or has it shared, so attendance can be judged without the transcript.
# Usage: jq -f bluedot-summary.jq <file>
{id, title, meetingTime, duration, meetingParticipants,
 uploadedBy: .uploadedBy.email,
 sharedWith: [(.sharedWithUsers // [])[].email],
 speakers: ([(.transcription // [])[].speakerTag] | group_by(.) | map({name: .[0], words: length}) | sort_by(-.words)),
 summary}
