#!/bin/sh
# Licensed (MIT) test files. Safe to commit together with their LICENSE files.
set -eu
cd "$(dirname "$0")"; mkdir -p seamlint dat-pattern-making
S=https://raw.githubusercontent.com/kana001-bit/Seamlint/c5bef7fdc57a756447d649af891360b172ea3289
D=https://raw.githubusercontent.com/datnguyen66/Dat-PatternMaking/5bea8b778339027e75453a79bd207ece9f7e4dec
curl -fsSL "$S/LICENSE" -o seamlint/LICENSE
curl -fsSL "$D/LICENSE" -o dat-pattern-making/LICENSE
for f in astm-layer14-blocks real-collar-astm real-cycling-knickers-astm real-cycling-knickers-wb-mismatch-astm real-foundation-skirt-astm real-waist-astm; do
  curl -fsSL "$S/test/fixtures/$f.dxf" -o "seamlint/$f.dxf"; done
for f in tee_base_M tee_graded; do
  curl -fsSL "$D/skills/dat-pattern-making/examples/basic-tee/$f.dxf" -o "dat-pattern-making/$f.dxf"; done
