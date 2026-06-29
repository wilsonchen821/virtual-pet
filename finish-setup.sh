#!/bin/bash
# Run this from your virtual-pet project directory
# Usage: bash finish-setup.sh

set -e

cd "$(dirname "$0")"

echo "=== Step 1: Remove git lock file ==="
rm -f .git/index.lock

echo ""
echo "=== Step 2: Clean up duplicate/unreferenced assets ==="
rm -f "src/assets/cloudfox-transparent.png"
rm -f "src/assets/claudeFoxOOO .png"
rm -f "public/assets/claudeFoxOOO.png"
rm -f "public/pet.jpeg"
rm -f "public/vite.svg"
rm -f "public/tauri.svg"
rm -f "src/assets/react.svg"
echo "Cleaned up duplicate assets"

echo ""
echo "=== Step 3: Clean install and build ==="
rm -rf node_modules package-lock.json
npm install
npm run tauri build

echo ""
echo "=== Done! ==="
echo "The built app is in src-tauri/target/release/bundle/"
