#!/bin/sh
set -eu
cd "$(dirname "$0")/scene"
blender=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
"$blender" -b --python-exit-code 1 -P build.py -P verify.py -P verify_pickle.py -P verify_poster.py
../node_modules/.bin/esbuild viewer.js --bundle --loader:.glb=binary --loader:.mp3=dataurl --loader:.wav=binary --minify --outfile=app.js
mkdir -p ../docs
(cat header app.js; echo '</script>') > ../docs/index.html
cp ../node_modules/three/LICENSE ../docs/three-license.txt
touch ../docs/.nojekyll
