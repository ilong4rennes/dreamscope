#!/bin/sh
set -e

echo "🚀 Starting DreamScope Worker..."

# Note: Worker does NOT run migrations - only API does that
# This prevents race conditions when multiple containers start

# Start the worker
echo "⚙️  Starting worker process..."
exec node apps/worker/dist/main
