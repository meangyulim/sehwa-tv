# the pictures of the sundial, from nothing. Needs Python with bpy (Blender as a module), numpy, scipy, pillow and OpenEXR, node with playwright, and the letters: @fontsource/noto-serif-kr 6.0.1 unpacked as ../font/package
python lines.py && node text.js && python ground.py && python trees.py && python scene.py pass=sky h=1296 spp=80 && python scene.py pass=lamp h=648 spp=160 && python pack.py
