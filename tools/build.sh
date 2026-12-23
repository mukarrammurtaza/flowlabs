#!/bin/sh
# Bundles src/scene.js with Three.js into site/assets/scene.js. Only needed after editing src/.
# Needs esbuild (brew install esbuild). Three.js is downloaded once into .cache/.
set -e
cd "$(dirname "$0")/.."
V=0.188.0
if [ ! -d .cache/node_modules/three ]; then
  mkdir -p .cache/node_modules
  curl -sSL "https://registry.npmjs.org/three/-/three-$V.tgz" | tar xz -C .cache/node_modules
  mv .cache/node_modules/package .cache/node_modules/three
fi
NODE_PATH=.cache/node_modules esbuild src/scene.js --bundle --minify --format=esm --target=es2022 \
  --legal-comments=eof --outfile=site/assets/scene.js
