#!/bin/sh
# These public samples carry no licence, so download them for local testing and do not commit them.
# Add tests/fixtures/dxf/_local/ to .gitignore.
set -eu
cd "$(dirname "$0")"; mkdir -p _local; cd _local
J=https://raw.githubusercontent.com/jagdishsethuraman/Garment-Nesting-Engine/3069d7970fe08108abed1c8639ec531b8012b6b7/samples
K=https://raw.githubusercontent.com/kadoya2005/apparel-cad/cc7634a40363fc4c446721fde5e53676dcde50ec/samples
for f in Polo_shirt_001.dxf Polo_shirt_001.rul trouser_pattern.dxf; do curl -fsSL "$J/$f" -o "$f"; done
curl -fsSL "$K/%E5%9E%8B%E7%B4%99%E3%83%86%E3%82%B9%E3%83%88_v1_C_%E6%97%A5%E6%9C%AC%E8%AA%9E%E5%90%8D_ShiftJIS.dxf" -o names_shiftjis.dxf
curl -fsSL "$K/%E5%9E%8B%E7%B4%99%E3%83%86%E3%82%B9%E3%83%88_v1_D_%E6%97%A5%E6%9C%AC%E8%AA%9E%E5%90%8D_UTF8.dxf" -o names_utf8.dxf
curl -fsSL "$K/%E5%9E%8B%E7%B4%99%E3%83%86%E3%82%B9%E3%83%88_v1_B_%E3%83%8E%E3%83%83%E3%83%81%E3%82%92%E7%B7%9A%E3%81%A7.dxf" -o notches_as_lines.dxf
ls -l
