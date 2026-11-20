#!/bin/bash

METHOD="$1"
URL="$2"

shift 2

curl -sS \
  -D /dev/stderr \
  -o >(jq .) \
  -X "$METHOD" "$URL" \
  "$@"
