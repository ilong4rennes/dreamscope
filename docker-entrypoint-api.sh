#!/bin/sh
set -e

echo "🚀 Starting DreamScope API..."

# Run database migrations
echo "🗄️  Running database migrations..."
./node_modules/.bin/prisma migrate deploy

echo "✅ Migrations complete!"

# Start the API server
echo "🌐 Starting API server on port ${PORT_API:-3000}..."
exec node apps/api/dist/main
