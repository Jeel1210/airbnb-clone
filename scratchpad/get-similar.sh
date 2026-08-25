#!/bin/zsh
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
mkdir -p public/images/similar
for attempt in 1 2 3 4 5 6 7 8; do
  missing=0
  for i in 1 2 3 4 5 6; do
    f="public/images/similar/s$i.jpeg"
    if [ -s "$f" ] && file "$f" | grep -q JPEG; then continue; fi
    missing=1
    curl -s -A "$UA" -H "Referer: https://airbnb-clone-umber-two.vercel.app/" \
      -o "$f" "https://airbnb-clone-umber-two.vercel.app/assets/images/similar/s$i.jpeg"
    file "$f" | grep -q JPEG || rm -f "$f"
    sleep 12
  done
  [ $missing -eq 0 ] && break
  echo "attempt $attempt done; have: $(ls public/images/similar 2>/dev/null | tr '\n' ' ')"
  sleep 45
done
echo FINAL: $(ls public/images/similar 2>/dev/null | tr '\n' ' ')
