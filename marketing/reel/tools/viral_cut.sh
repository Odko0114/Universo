#!/bin/sh
# Cut a licensed clip into the template's hook: normal speed, then slow-mo on the climax.
# usage: tools/viral_cut.sh in.mp4 out.mp4 START CLIMAX END   (seconds in the source)
# e.g. jenga: 3.6 10.3 11.4  -> set `peak` in src/Viral.tsx ~ 17 frames into the slow part
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,split=2[a][b];[a]trim=$3:$4,setpts=(PTS-STARTPTS)/1.3[s1];[b]trim=$4:$5,setpts=(PTS-STARTPTS)*1.8[s2];[s1][s2]concat=n=2:v=1:a=0,format=yuv420p" -c:v libx264 -crf 17 -preset veryfast -an "$2"
# audio (2026-12-18 Jenga): render with --muted, then mux: Pixabay music 0→peak (hard cut at the climax),
# wooden clatter sfx (public/viral/jenga_sfx.wav, synthesised), music resumes from screen start:
# ffmpeg -i music.mp3 -i music.mp3 -i sfx.wav -filter_complex "[0:a]atrim=0:5.73,afade=t=out:st=5.68:d=0.05[a];[1:a]atrim=6.9:14,asetpts=PTS-STARTPTS,afade=t=in:d=0.35,afade=t=out:st=6.1:d=1,adelay=6900|6900[b];[a][b]amix=inputs=2:normalize=0,volume=0.8[m];[m][2:a]amix=inputs=2:normalize=0[o]"
# audio (2026-12-19 Keaton, phone bridge): music 0→2.88 s (house lands), synthesised impact (tools/keaton_sfx.py) at 2.88 s,
# silence while he stands there, music back from 5.9 s (phone pull-back):
# [1:a]atrim=0:2.88,afade=t=out:st=2.84:d=0.04[a];[2:a]atrim=3.0:11.1,asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=7.1:d=1,adelay=5900|5900[b]
