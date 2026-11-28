# Shruti and Jayesh ki kahani

Open `index.html` in a browser, then scroll. Shruti waits at the center of the screen while Jayesh rides in from the left, the characters meet at the pickup pose, and the bike continues along Marine Drive before receding in a rear view. Scroll position drives the layered motion and pose changes. Keep the five image slots in order when replacing the artwork. Guests with reduced motion enabled get the same story as still images.

No installation or build is required. To preview through a local server, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and visit `http://127.0.0.1:8000/`.

Edit `wedding.js` to set the names, date, invitation message and image paths. Copy replacement images to `assets/story/`, then update `storyBackground` or the relevant `storyScenes` entry. Transparent PNG or WebP images work best for the characters. The date displays “Wedding date to be announced” until you set it.

To show the details and RSVP below the story, fill in the venue, schedule, gallery and contact information and set `showWeddingDetails` to `true`. Set `whatsapp` to an international number using only digits to enable actual RSVP messages. An empty number leaves RSVP in preview mode.

The SJ monogram is used for the favicon and on the dark screens. The opening version traces its outlines and fills them in warm gold. Set `openingLogo` and `logo` in `wedding.js` to change the opening and regular artwork.

The bundled MP3 starts at 0:30 and loops from that point. The site requests playback when the page loads. If a browser blocks audio autoplay, playback is retried on the guest’s first tap or key press. Change `music` or `musicStartSeconds` in `wedding.js` to swap the track or its start time.

The story begins scrolling automatically after the opening monogram. Use the scroll control to pause or resume, or scroll manually to take over. The site follows your device’s reduced-motion preference.
