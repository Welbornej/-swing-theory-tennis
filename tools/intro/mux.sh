# puts a new mix on the finished pictures without drawing them again
for n in ${*:-night beach rocket sorry again clay quiet point world six}; do ffmpeg -v error -y -i out/$n.mp4 -i snd/$n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -ar 44100 -movflags +faststart -t 7.742 out/_$n.mp4 && mv out/_$n.mp4 out/$n.mp4; done
