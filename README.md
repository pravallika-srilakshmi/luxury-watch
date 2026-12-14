# FOSSIL Signature — Luxury Motion-Flow Watch Website

An interactive black-and-gold luxury showcase website for the **Fossil Signature CS-1 Master Calendar Chronoquartz (`FSI2000`)** gold watch, built with semantic HTML5, modern CSS3, vanilla JavaScript, and a lightweight Node.js static server with MP4 byte-range streaming.

---

## Project Structure

```text
watch/
├── index.html                        # Main 4-section webpage structure
├── styles.css                        # Black-and-gold luxury theme, layout, and animations
├── script.js                         # Scroll motion-flow engine, canvas dust, and carousel
├── server.js                         # Local Node HTTP server with HTTP 206 Range support
├── assets/
│   ├── watch-rotates-dismantle.mp4   # Hero watch rotation & dismantle video (4.03s)
│   ├── clock-needle-rotate.mp4       # Scroll-driven rotating watch needles video (8.04s)
│   └── fossil-watch.jpg              # High-resolution gold Fossil watch photograph
├── intro                             # Original prompt/spec for Section 1
├── work                              # Original prompt/spec for Section 2
├── remain                            # Original prompt/spec for Section 3
└── execute                           # Workspace note file
```

---

## Website Sections

1. **Hero Introduction (`#intro`)**
   - Displays the main headline (*"TIMELESS ELEGANCE. UNMATCHED PRESENCE."*), introductory quotation, description, and `"Discover the Watch"` CTA on the left.
   - Plays `assets/watch-rotates-dismantle.mp4` seamlessly blended into the obsidian black background on the right with subtle pointer parallax and scroll fade.

2. **Continuous Horology Showcase (`#work`)**
   - A `240vh` sticky full-screen stage pairing `assets/clock-needle-rotate.mp4` (seamlessly edge-masked against the black background with a golden glow) on the right with a 4-part sequential scroll flow on the left:
     - `01 · Precision & Elegance`
     - `02 · Character & Prestige`
     - `03 · Horological Craftsmanship`
     - `04 · Timeless Authority`
   - Scroll momentum smoothly modulates the watch video's playback rate (`1.0x`–`2.1x`) without seek stutter.

3. **Watch Showcase (`#remain`)**
   - Features `assets/fossil-watch.jpg` on the left with a warm golden radial aura, paired with luxury quotations and key specification highlights on the right.

4. **Automatic & Manual Luxury Slideshow (`#slides`)**
   - Full-width six-slide carousel moving smoothly **right to left** (`6000ms` auto-advance when visible, seamless loop back to Slide 1 after Slide 6):
     1. **Precision and Excellence**
     2. **Timeless Luxury**
     3. **Pride and Prestige**
     4. **Quality and Craftsmanship**
     5. **Precious Value** (displays verified Fossil India MRP **₹67,495** for *Fossil Signature CS-1 / FSI2000*)
     6. **A Statement of Identity**
   - Includes **Previous (`←`)**, **Next (`→`)**, and six clickable indicator dots (`#slideIndicators`). Manual navigation pauses auto-advance for **9 seconds** (`9000ms`) so visitors can read comfortably before automatic sliding resumes.

---

## Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (tested with v22.14.0; no external npm packages required)

### Start the Server

```powershell
node server.js
```

Then open your browser to:

- http://127.0.0.1:4173/

To use a custom port:

```powershell
$env:PORT=8080; node server.js
```

---

## Technical Notes

- **Zero External Build Dependencies**: Runs directly with standard browser APIs (`IntersectionObserver`, `requestAnimationFrame`, HTML5 `<video>`, `<canvas>`) and Google Fonts (`Cinzel`, `Cormorant Garamond`, `Montserrat`) with system serif/sans fallbacks.
- **Smooth Video Streaming**: `server.js` handles `Range` headers (`206 Partial Content`) so `.mp4` videos stream and loop reliably in modern browsers.
- **Accessibility**: Respects `prefers-reduced-motion: reduce` by disabling parallax, particle animation, and automatic slide intervals while keeping content readable.

