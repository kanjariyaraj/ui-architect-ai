#!/bin/bash

# Clean all dist and node_modules
echo "Cleaning all dist and node_modules..."

find . -name "node_modules" -type d -prune -exec rm -rf '{}' +
find . -name "dist" -type d -prune -exec rm -rf '{}' +
find . -name ".next" -type d -prune -exec rm -rf '{}' +
find . -name "out" -type d -prune -exec rm -rf '{}' +

echo "Done."
