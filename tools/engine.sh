#!/bin/sh
# builds game/world.js, the 3D court, from engine/src. needs: cd engine && npm i --no-save three@0.188 esbuild
cd "$(dirname "$0")/../engine" && node_modules/.bin/esbuild src/world.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=../game/world.js --log-level=warning && wc -c ../game/world.js
