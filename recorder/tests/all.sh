#!/bin/bash
# Runs the counting tests for the three kinds of pages side by side. Prints what went wrong and one line for each.
cd "$(dirname "$0")/.." || exit 1
for k in gemini dots muse; do AT=${AT:-4} node tests/turns.cjs "$k" > "/tmp/recorder-$k.txt" 2>&1 & done
wait
bad=0; for k in gemini dots muse; do echo "$k: $(tail -1 "/tmp/recorder-$k.txt")"; grep '^✗\|Error' "/tmp/recorder-$k.txt" && bad=1; done
exit $bad
