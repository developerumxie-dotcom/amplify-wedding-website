# Amplify Weddings — website

A static website: open `index.html` in a browser, or upload the whole folder to any host
(Netlify, Vercel, GitHub Pages, Hostinger, cPanel, or a Wix/HTML embed).

```
index.html     the page
css/style.css  all styles and animations
js/main.js     mobile menu, enquiry form, browser check
images/deco/   torans, banana tree, flower tree and birds cut from the elephant illustration (section decorations)
images/        elephants-band-1280/2560.webp (illustration under the hero and above the footer)
video/         amplify-doors.mp4 (your Magnific video, untouched), amplify-doors-h264.mp4 (backup for browsers without HEVC), poster.jpg
```

## Before going live
1. Open `js/main.js` and fill in `WHATSAPP_NUMBER`, `PHONE_DISPLAY` and `EMAIL` at the top.
2. In `index.html`, replace the three `[YOUR PRICE]` placeholders and the `[XX]` count if present.
3. Gallery frames say "Your photo here": swap in real photos when ready.

## Notes
- Fonts load from Google Fonts (Cinzel, Cormorant Garamond, Great Vibes, Jost, Rozha One).
- Scroll animations (doors opening, 3D arch walk, spinning gallery) are pure CSS scroll-driven
  animations: they run in Chrome, Edge and recent Safari. Other browsers show every section
  fully drawn, without motion. Phones and "reduce motion" users get the calm version too.
- The enquiry form opens WhatsApp (or email) with the couple's details filled in.

## Hero (your video)
The hero plays video/amplify-doors.mp4 exactly as Magnific delivered it (1920x1080, HEVC 10-bit).
Scrolling down plays the video at its natural speed until it reaches the point you have scrolled to;
scrolling up plays amplify-doors-reverse.mp4 (the same film reversed), so the doors close again. After the last frame the
text rises in. Browsers that cannot play HEVC (e.g. Firefox) automatically use amplify-doors-h264.mp4.
To use a new video, replace amplify-doors.mp4 (and the backup) with files of the same names.
