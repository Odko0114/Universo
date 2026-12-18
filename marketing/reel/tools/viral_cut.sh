#!/bin/sh
# Cut a licensed clip into the template's hook: normal speed, then slow-mo on the climax.
# usage: tools/viral_cut.sh in.mp4 out.mp4 START CLIMAX END   (seconds in the source)
# e.g. jenga: 3.6 10.3 11.4  -> set `peak` in src/Viral.tsx ~ 17 frames into the slow part
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,split=2[a][b];[a]trim=$3:$4,setpts=(PTS-STARTPTS)/1.3[s1];[b]trim=$4:$5,setpts=(PTS-STARTPTS)*1.8[s2];[s1][s2]concat=n=2:v=1:a=0,format=yuv420p" -c:v libx264 -crf 17 -preset veryfast -an "$2"
