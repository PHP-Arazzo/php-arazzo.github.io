#!/usr/bin/env bash
# Runs `arazzo run` against petstore-workflow.arazzo.yaml with a local mock
# Petstore server so the CLI `run` command can execute end-to-end.
#
# Usage:
#   bash cli-run.sh /path/to/php-arazzo

set -euo pipefail

REPO="$1"
MOCK_SERVER="$REPO/petstore-mock.php"
CLI_BIN="$REPO/packages/cli/bin/arazzo"
WORKFLOW="$REPO/petstore-workflow.arazzo.yaml"

# Start the mock Petstore server in the background.
php -S 127.0.0.1:8080 "$MOCK_SERVER" > /tmp/arazzo-mock-server.log 2>&1 &
SERVER_PID=$!

# Wait for the server to be ready.
for i in $(seq 1 20); do
  if curl -sf -o /dev/null http://127.0.0.1:8080/v3/user/login 2>/dev/null; then
    break
  fi
  sleep 0.5
done

# Run the workflow via the CLI.
php "$CLI_BIN" run "$WORKFLOW" \
  -w loginAndRetrievePets \
  -i '{"username":"alice","password":"secret"}'

EXIT_CODE=$?

# Stop the mock server.
kill "$SERVER_PID" 2>/dev/null || true
wait "$SERVER_PID" 2>/dev/null || true

exit "$EXIT_CODE"
