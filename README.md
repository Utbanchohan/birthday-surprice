# Birthday Surprise

A premium, dark-romantic, cinematic birthday experience built as an interactive love letter.

The project is a single-page React application created with Vite. It combines custom 3D scenes, atmospheric animation, handwritten-style typography, and a personal birthday message into one immersive experience.

---

## Table of Contents

- [Current Experience](#current-experience)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Personalization](#personalization)
- [Music Setup](#music-setup)
- [Drone Portrait](#drone-portrait)
- [How the Experience Works](#how-the-experience-works)
- [Responsive Design and Accessibility](#responsive-design-and-accessibility)
- [Performance Notes](#performance-notes)
- [Deployment](#deployment)
- [Implementation History](#implementation-history)
- [Known Notes and Next Steps](#known-notes-and-next-steps)
- [Available Scripts](#available-scripts)

---

## Current Experience

The website currently follows this flow:

1. **Cinematic intro**
   - Full-screen dark romantic scene.
   - Floating 3D heart surrounded by particles and rose petals.
   - Glowing recipient name.
   - "Someone made something special for you..." headline.
   - "Open Your Surprise" button.

2. **Drone portrait**
   - First section after the intro.
   - Fixed production portrait loaded from `/assets/images/drone-portrait.png`.
   - The photograph is processed automatically in the browser.
   - The scene starts as a dark night sky at the top of the experience.
   - Thousands of drones rise from below toward their assigned image pixels.
   - The exact portrait forms from particles and holds indefinitely.
   - The portrait is rendered as warm gold drone dots with a soft oval night-sky fade.
   - Two seconds after the portrait forms, a gold dot-matrix greeting appears below it: "HAPPY BIRTHDAY" and the recipient's name.
   - The greeting is made of the same drone particles and is not a DOM overlay.
   - Romantic fireworks loop outside the image area.
   - Development mode adds local upload/preview controls; production hides them.

3. **Birthday reveal**
   - "Happy Birthday, [Name]" animated reveal.
   - Recipient name displayed in a glowing script font.
   - December 5 date treatment.
   - Animated two-tier birthday cake with a candle flame and warm glow.
   - Heartfelt birthday subtitle.

4. **Birthday letter**
   - Cream paper card with a wax-seal detail.
   - Handwritten-style typography.
   - Scroll-triggered paragraph reveal.
   - Full personal letter content.

5. **Final wish**
   - Full-screen 3D glowing heart with floating petals and golden particles.
   - "Make a wish..."
   - Blessing and closing message.
   - Slow particle fade and cinematic ending.


The photo/video gallery was intentionally removed completely. There are currently no gallery sections, photo cards, video cards, or gallery media references in the application.

The drone portrait is the only image feature. Production uses a single fixed portrait image. Development mode provides a local preview lab for selecting and testing an image; no file is uploaded to a server.

---

## Tech Stack

| Technology | Version | Purpose |
| --- | --- | --- |
| React | 19.3.1 | UI and component architecture |
| React DOM | 19.3.1 | Browser rendering |
| Vite | 8.4.0 | Development server and production build |
| Three.js | 0.187.0 | 3D rendering |
| React Three Fiber | 9.8.2 | React renderer for Three.js |
| Drei | 10.7.9 | Three.js helpers |
| Framer Motion | 14.14.0 | UI transitions, reveals, and sequencing |
| Oxlint | 1.94+ | Linting |
| CSS | Modern CSS | Layout, atmosphere, typography, cake animation, responsive behavior |

The project uses JavaScript and JSX. It is not a TypeScript project.

---

## Features

### Cinematic Intro

- Full-screen fixed intro overlay.
- Custom extruded 3D heart.
- Golden dust and blush particle system.
- Falling rose petals.
- Glowing heart sprite.
- Gentle mouse parallax on desktop.
- Device-orientation tilt on devices where permission is already available.
- Animated recipient name.
- Intro timeline:
  - `idle`: intro copy, heart, and button visible.
  - `glow`: heart glow intensifies and camera starts moving closer.
  - `burst`: heart disappears and particle burst begins.
  - `leaving`: intro fades into the main experience.
- Reduced-motion preference shortens the intro timeline.

### 3D Heart Scene

- Procedurally generated heart geometry.
- Glossy physical material with rose/emissive shading.
- Soft additive glow sprite.
- Animated particle cloud sampled from the heart geometry.
- Camera zoom and parallax.
- Rose petals rendered with instanced geometry.
- Golden/pink floating particles.
- Particle and petal fade support for the finale.
- The heart geometry is rotated 180 degrees so the heart appears upright with the point at the bottom.

### Background Music

- Music is managed through a custom `useBackgroundMusic` hook.
- Uses `/assets/music/birthday-song.mp3`.
- Attempts autoplay on load.
- If autoplay is blocked, retries on the first pointer, touch, or keyboard interaction.
- Smooth fade-in after playback begins.
- Fade-out on page visibility changes and page hide.
- Music does not restart between sections because the audio instance lives at the app level.
- No visible audio player or controls.
- Music ducking support is included for video playback events, even though the video gallery was removed.

### Birthday Reveal

- Animated Framer Motion entrance.
- Large serif "Happy Birthday" line.
- Glowing script recipient name.
- "December 5" date divider.
- Personalized subtitle.
- Animated CSS birthday cake:
  - Two tiers.
  - Blush and rose-gold palette.
  - Frosting details and sprinkles.
  - Lit candle with a flickering flame.
  - Warm flame glow.
  - Gentle floating animation.
  - Ambient sparkle accents.
- Floating hearts and petals around the hero.

### Letter Section

- Elegant paper card with subtle texture and inset border.
- Wax-seal-inspired detail.
- Handwritten font for the letter body.
- Scroll-triggered paragraph reveals with blur and fade.
- Personalized salutation.
- Signature area.

### Drone Portrait Experience

- Fixed production portrait image at:
  ```text
  public/assets/images/drone-portrait.png
  ```
- Public path used by the app:
  ```text
  /assets/images/drone-portrait.png
  ```
- Production visitors automatically see the fixed portrait.
- Development mode includes a local preview lab with:
  - Upload Image
  - Change Image
  - Original Image Preview
  - Drone Portrait Preview status
  - Replay Animation
  - Fullscreen Preview
  - Hide Controls
- Uploads are local only. There is no backend, external API, or upload of the image anywhere.
- Upload controls are hidden in the production build.
- The original photograph is never modified or overwritten.
- Direct Canvas API pixel-to-particle conversion:
  - Supported formats: PNG, JPG, JPEG, WebP.
  - Image is scaled with its aspect ratio preserved.
  - Fully transparent pixels are the only pixels ignored.
  - Local client-side selfie segmentation removes the background for a clean drone cutout.
  - If no person is detected, it falls back to the gold oval treatment.
  - No cropping or distortion.
  - One particle per pixel of the processed image, with no random sampling gaps.
  - Luminance mapped to a warm gold/ivory drone palette.
  - Soft oval edge fade so the portrait floats in the night sky.
- Adaptive high-density particle budgets:
  - Mobile: 90,000 to 120,000 particles depending on device capability.
  - Tablet: 110,000 to 130,000 particles.
  - Desktop: 130,000 to 150,000 particles.
- Animation sequence starts automatically when the section enters view:
  1. The section starts as a dark night sky.
  2. Thousands of glowing drones rise from below.
  3. Each drone moves toward its assigned image pixel.
  4. The gold dot portrait gradually forms.
  5. The completed portrait holds indefinitely.
  6. Two seconds later, the recipient's name and "HAPPY BIRTHDAY" form below in matching gold drone dots.
  7. Subtle romantic fireworks and sky rings surround the portrait.
- The portrait is rendered entirely from individual particles. It is not a normal photograph with a particle overlay.
- The particle formation is shader-driven, so the browser does not update every particle position on the CPU each frame.
- Processed particle data is cached in memory for replay.
- If the image is missing or fails to process, the section shows a clear error instead of silently showing a heart animation. Development mode allows immediate re-selection.
- The section begins the main experience and links into the birthday reveal with the cake.

### Finale

- Second Three.js scene with the heart, petals, and golden particles.
- Cinematic vignette and particle fade.
- Text sequence:
  - "Make a wish..."
  - "May this year bring you everything your heart deserves."
  - Closing message.
- Canvas rendering pauses when the finale is off-screen.

### Atmosphere and UI

- Deep burgundy, black, blush pink, rose, and gold palette.
- Cormorant Garamond for display typography.
- Parisienne for script accents.
- Caveat for handwritten letter text.
- Inter for interface/body text.
- Ambient petals and floating hearts.
- Scroll progress indicator.
- Soft background gradients and grain.
- Custom heart favicon.
- No admin panel, browser alerts, or visible audio player.
- Development-only portrait preview controls; production shows only the finished experience.

---

## Project Structure

```text
birthday-surprise/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .oxlintrc.json
├── README.md
├── public/
│   ├── favicon.svg
│   ├── mediapipe/
│   │   └── wasm/
│   ├── models/
│   │   └── selfie_segmenter.tflite
│   └── assets/
│       ├── images/
│       │   ├── .gitkeep
│       │   └── drone-portrait.png
│       ├── music/
│       │   └── .gitkeep
│       └── videos/
│           └── .gitkeep
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── assets/
    │   └── .gitkeep
    ├── components/
    │   ├── AmbientPetals.jsx
    │   ├── BirthdayCake.jsx
    │   ├── CameraRig.jsx
    │   ├── CinematicScene.jsx
    │   ├── DroneGreeting.jsx
    │   ├── DronePortraitScene.jsx
    │   ├── Fireworks.jsx
    │   ├── GlowSprite.jsx
    │   ├── GoldenParticles.jsx
    │   ├── HeartMesh.jsx
    │   ├── HeartParticles.jsx
    │   ├── Intro.jsx
    │   ├── ParticlePortrait.jsx
    │   ├── Reveal.jsx
    │   ├── RosePetals.jsx
    │   ├── ScrollProgress.jsx
    │   └── SectionHeading.jsx
    ├── data/
    │   └── content.js
    ├── hooks/
    │   ├── useBackgroundMusic.js
    │   ├── useDronePortrait.js
    │   └── usePrefersReducedMotion.js
    ├── sections/
    │   ├── DronePortraitSection.jsx
    │   ├── FinaleSection.jsx
    │   ├── LetterSection.jsx
    │   └── RevealHero.jsx
    ├── styles/
    │   ├── cake.css
    │   ├── components.css
    │   ├── globals.css
    │   ├── intro.css
    │   ├── portrait.css
    │   └── sections.css
    └── utils/
        ├── dotText.js
        ├── glowPointsMaterial.js
        ├── heartGeometry.js
        ├── portraitParticles.js
        └── seededRandom.js
```

`drone-portrait.png` and `birthday-song.mp3` are expected to be provided manually by the project owner. They are not generated or included by the project.

### Key Files

- `src/App.jsx`
  - Mounts the intro, main sections, scroll progress, and music hook.
  - Locks body scrolling while the intro is active.
  - Prevents the main app from being interactive during the intro using `inert`.
  - Sets the document title from the recipient data.

- `src/data/content.js`
  - Main personalization file.
  - Recipient name and birthday.
  - Drone portrait image path.
  - Intro copy.
  - Letter paragraphs.
  - Finale copy.

- `src/sections/RevealHero.jsx`
  - Birthday reveal section.
  - Includes the animated cake.

- `src/sections/LetterSection.jsx`
  - Personal letter section.

- `src/sections/DronePortraitSection.jsx`
  - Drone portrait section.
  - Starts the portrait animation automatically when it enters view.
  - Shows loading and clear error states.
  - Includes the development-only upload and preview lab.

- `src/sections/FinaleSection.jsx`
  - Final 3D wish scene.

- `src/components/DronePortraitScene.jsx`
  - R3F canvas for the portrait experience.
  - Fits an orthographic camera to the portrait aspect ratio.
  - Sequences the portrait formation and fireworks.

- `src/components/ParticlePortrait.jsx`
  - Main gold-dot portrait particle cloud.
  - Shader-driven upward drone formation from start positions to image pixels.
  - Holds the completed portrait indefinitely.

- `src/components/DroneGreeting.jsx`
  - Gold dot-matrix name greeting below the portrait.
  - Forms two seconds after the portrait and remains part of the drone scene.

- `src/components/Fireworks.jsx`
  - Subtle looping particle fireworks positioned outside the portrait rectangle.

- `src/hooks/useDronePortrait.js`
  - Loads and processes the active portrait image.
  - Handles loading, ready, and error states.
  - Busts cache entries by source version.

- `src/utils/portraitParticles.js`
  - Direct Canvas pixel extraction.
  - Adaptive gold-dot particle budget.
  - One particle per pixel of the processed image, with no random sampling gaps.
  - Luminance-to-gold mapping and oval edge fade.
  - In-memory result cache.

- `src/utils/dotText.js`
  - Canvas layout for the gold dot-matrix greeting below the portrait.

- `@mediapipe/tasks-vision`
  - Local selfie-segmentation model runtime.
  - Loaded dynamically for portrait processing.

- `src/utils/glowPointsMaterial.js`
  - Shared circular point shader.
  - GPU morph support for the drone formation.
  - Normal blending for the portrait and additive blending for fireworks.

- `src/components/CinematicScene.jsx`
  - Shared 3D scene for the intro and finale.
  - Composes the heart, particles, petals, lighting, camera, and effects.

- `src/components/Intro.jsx`
  - Intro overlay and transition sequence.

- `src/components/BirthdayCake.jsx`
  - CSS-based animated cake with candle.

- `src/hooks/useBackgroundMusic.js`
  - Audio lifecycle, autoplay retry, fades, and video-ducking event handling.

- `src/utils/heartGeometry.js`
  - Custom heart shape and extrude geometry.
  - Rotated so the heart is upright.

---

## Getting Started

### Requirements

- Node.js 20.19+ recommended for Vite 8.
- npm 10+ recommended.

### Install

```bash
npm install
```

### Start Development

```bash
npm run dev
```

The app is normally available at:

```text
http://localhost:5173
```

### Lint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

---

## Personalization

### Recipient Name and Date

Edit `src/data/content.js`:

```js
export const recipient = {
  name: 'Beautiful',
  birthday: 'December 5',
}
```

The name is currently a placeholder: `"Beautiful"`. Replace it with the recipient's name.

### Intro Copy

Also in `src/data/content.js`:

```js
export const introCopy = {
  eyebrow: 'A little universe, made for one person',
  headline: 'Someone made something special for you...',
  button: 'Open Your Surprise',
}
```

### Letter

The letter paragraphs live in `letterParagraphs` inside `src/data/content.js`.

### Finale Text

The finale copy lives in `finaleCopy` inside `src/data/content.js`.

### Drone Portrait Image

Place one original photograph at:

```text
public/assets/images/drone-portrait.png
```

The public path is fixed in `src/data/content.js`:

```js
export const dronePortraitImage = '/assets/images/drone-portrait.png'
```

The production build loads this file automatically.

In development mode, the Drone Portrait section also shows a preview lab with upload, change image, original preview, replay, fullscreen preview, and hide controls. Uploads are local browser object URLs and are not written to disk or sent to a server.

To finalize a chosen image, save it manually as:

```text
public/assets/images/drone-portrait.png
```

If the file is missing or fails to process, the section shows a clear error and the development lab can select another image. Production does not show upload controls.

### Music

The expected file is:

```text
public/assets/music/birthday-song.mp3
```

If the file is missing, the website will not play background music. Autoplay rules are handled in code, but the browser still needs a valid audio file.

See [Music Setup](#music-setup).

### Colors and Typography

Global design tokens are in `src/styles/globals.css`.

Fonts are loaded in `index.html` from Google Fonts:

- Cormorant Garamond
- Parisienne
- Caveat
- Inter

Local fallback fonts are defined in CSS, so the layout remains usable if Google Fonts fails to load.

### Cake

The cake markup is in `src/components/BirthdayCake.jsx`.

Cake colors, dimensions, frosting, flame animation, and sparkle effects are in `src/styles/cake.css`.

### 3D Scene

Particle counts, petal counts, lighting colors, and scene composition are in `src/components/CinematicScene.jsx`.

Heart material and rotation are in `src/components/HeartMesh.jsx`.

Camera distance and zoom behavior are in `src/components/CameraRig.jsx`.

---

## Music Setup

Place your music file here:

```text
public/assets/music/birthday-song.mp3
```

The public path used by the app is:

```text
/assets/music/birthday-song.mp3
```

Music behavior:

1. The app attempts to start music on page load.
2. If the browser blocks autoplay, music starts after the first pointer, touch, or keyboard interaction.
3. Volume fades in smoothly after playback begins.
4. Music is faded down when the page becomes hidden and resumed when the page becomes visible again.
5. Music is app-level, so it does not restart when moving between sections.
6. No visible controls are rendered.

If music does not play:

- Confirm the file exists at `public/assets/music/birthday-song.mp3`.
- Confirm the filename is exactly `birthday-song.mp3`.
- Confirm the file is a valid MP3.
- Click or tap once on the page; browsers commonly block autoplay until a user interaction.
- Check the browser console/network panel for a 404 or decoding error.

---

## Drone Portrait

### Production Image

```text
File: public/assets/images/drone-portrait.png
URL:  /assets/images/drone-portrait.png
```

The production experience loads this fixed local image automatically. Every visitor sees the same final portrait.

In development, the section includes a preview lab. Upload controls are not present in the production build.

The original image is read by the browser and is never overwritten.

### Development Preview Lab

Available in `npm run dev` only:

- Upload Image
- Change Image
- Original Image Preview
- Drone Portrait Preview status
- Particle count display
- Replay Animation
- Fullscreen Preview
- Hide Controls / Show Controls

Uploaded files are converted to browser object URLs. Nothing is uploaded to a server and no backend is required.

To finalize a chosen image, save it manually as `public/assets/images/drone-portrait.png`.

### Direct Pixel Processing

The processing pipeline lives in `src/utils/portraitParticles.js`.

1. Load the selected image with the browser image API.
2. Scale it down only if needed, preserving the exact aspect ratio.
3. Read pixels using `CanvasRenderingContext2D.getImageData`.
4. Ignore only pixels whose alpha is exactly zero.
5. Downscale the image so its pixel count fits the particle budget, then use every pixel as a particle.
6. Run local selfie segmentation when available and keep only person pixels.
7. Map image luminance to the warm gold/ivory drone palette.
8. Apply a soft oval night-sky edge fade.
9. Convert sampled pixels into particle target coordinates.
10. Generate independent start positions below the screen for the drone rise.
11. Cache the processed result in memory.

The selfie segmentation model and WASM runtime are stored locally in `public/models` and `public/mediapipe`. No external image API is called. If segmentation cannot find a person, the portrait falls back to the gold oval treatment.

### Particle Budget

| Device | Particle count |
| --- | --- |
| Mobile, lower capability | 90,000 |
| Mobile, mid capability | 100,000 |
| Mobile, high capability | 120,000 |
| Tablet | 110,000 to 130,000 |
| Desktop | 130,000 to 150,000 |

The actual count can be lower when the image contains transparent pixels or when the requested count exceeds the number of image pixels.

### Animation Timeline

Once the section enters view and the image is ready:

1. The canvas starts almost completely dark.
2. Glowing drones begin below the visible area.
3. Each drone moves toward its assigned original-image pixel.
4. The gold dot portrait gradually forms.
5. The completed portrait holds indefinitely.
6. Two seconds later, "HAPPY BIRTHDAY" and the recipient's name form below as gold drone dots.
7. Subtle romantic fireworks and dotted sky rings surround the scene.
8. The portrait continues with per-particle twinkling.

The animation is GPU-driven through a custom shader. Particle positions are not recomputed in JavaScript every frame.

### Missing or Failed Image

If the image is missing or cannot be processed:

- The page does not crash.
- The section shows a clear error message.
- In development, the user can immediately select another image.
- Production does not expose upload controls.
- No silent heart fallback is shown.

### Cache

Processed particle data is cached in memory. Selecting a new upload clears the old cache. Replay uses the cached particle data instead of reprocessing the image.

---

## How the Experience Works

### Intro Sequencing

The intro stages are managed in `src/components/Intro.jsx`.

- `idle`: intro is ready.
- `glow`: triggered by the button.
- `burst`: heart particles explode outward.
- `leaving`: overlay fades away and is removed.
- `onComplete`: unlocks the main experience.

The intro locks body scrolling while active.

### Heart Geometry

`src/utils/heartGeometry.js`:

- Builds a heart-shaped `THREE.Shape`.
- Extrudes it into a 3D object.
- Centers and scales the geometry.
- Rotates the geometry 180 degrees around the Z axis.
- This rotation is what keeps the visible heart upright with the point at the bottom.

### 3D Scene Composition

`CinematicScene` composes:

- Camera rig with pointer and device-orientation parallax.
- Ambient, directional, rose, violet, and gold lighting.
- Glowing heart mesh.
- Heart-derived particle cloud.
- Rose petal instances.
- Golden/pink ambient particles.
- Glow sprite.
- Decorative ring.

The same scene is reused with different modes for the intro and finale.

### Drone Portrait Animation

`DronePortraitScene` and `ParticlePortrait` use a custom circular point shader. The portrait uses normal blending for accurate colors; fireworks use additive blending.

- Particle positions are stored in typed arrays.
- The animation begins when the section enters view.
- Particle count is selected from the viewport width.
- Heart targets are sampled from the upright heart geometry.
- Portrait targets come from the processed photograph.
- The same particles interpolate from sky positions to heart positions, then from heart positions to portrait positions.
- Colors interpolate from warm heart colors to the photograph's own colors.
- The recipient name uses a second particle cloud generated from Canvas text rendering.
- Fireworks use looping additive particle bursts around the portrait.
- The portrait canvas only renders continuously while it is in view.

### Reduced Motion

The app respects `prefers-reduced-motion`:

- Framer Motion uses `MotionConfig reducedMotion="user"`.
- CSS animations are shortened under the media query.
- Ambient DOM petals and floating hearts are hidden.
- 3D particle, petal, glow, and camera motion are reduced or frozen.
- The intro timeline is shortened.

### WebGL Fallback

The intro and finale Three.js canvases have a styled glowing-heart fallback when WebGL is unavailable. The drone portrait shows a clear text error if WebGL cannot be created.

### Scroll Progress

A thin rose/gold progress bar tracks page scroll after the intro.

---

## Responsive Design and Accessibility

- Mobile-first adjustments with `clamp()` sizing.
- Desktop, tablet, and phone breakpoints.
- Intro uses `100svh` and safe-area padding.
- 3D camera distance adjusts for portrait screens so the heart does not overflow.
- Reduced-motion support is implemented in CSS, Framer Motion, and Three.js animation code.
- The intro uses `inert` on the main app while active.
- Decorative visuals use `aria-hidden`.
- The cake has an accessible image label.
- Focus states are styled.
- The photo/video gallery is not present.
- The drone portrait is decorative; the portrait section has a visible heading and a link to the final wish.

---

## Performance Notes

- Three.js canvas device pixel ratio is capped at `1.75`.
- Particle counts are intentionally limited for ambient scenes.
- The finale canvas only renders continuously while in view.
- The drone portrait canvas only renders continuously while in view.
- Portrait density adapts from about 90,000 particles on lower-capability mobile devices up to about 150,000 on desktop.
- The drone formation is evaluated in the vertex shader instead of looping over every particle in JavaScript each frame.
- Processed portrait data is cached for the current session.
- Uploading a new image clears the old portrait cache.
- Seeded randomness is used for consistent particle/petal layouts.
- The intro canvas unmounts after the intro completes.
- The only image used by the current version is `drone-portrait.png`; there are no gallery videos.

### Build Size

The production build currently reports a chunk larger than 500 kB. This is due to Three.js and R3F being bundled together. The gzipped JavaScript is around 373 kB.

This is a Vite warning, not a build failure. The build completes successfully. If smaller chunks are needed later, Three.js/R3F scenes can be split with dynamic imports or manual chunking.

---

## Deployment

The project is ready for static deployment and is compatible with Vercel.

### Vercel

1. Import the project into Vercel.
2. Vercel should detect Vite automatically.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add the music file to `public/assets/music/` before deploying so it is included in the build output.
6. Add the portrait file to `public/assets/images/drone-portrait.png` before deploying.

### Important

- This is a static frontend-only project.
- No backend, database, authentication, or serverless functions are required.
- Media in `public/` is copied into the production build.

---

## Implementation History

The project went through the following stages:

### 1. Initial Vite React Structure

- Preserved the existing Vite React JavaScript/JSX project.
- Installed Three.js, React Three Fiber, Drei, and Framer Motion.
- Organized source into components, sections, styles, data, hooks, and utilities.
- Kept public asset folders for manually added media.

### 2. Cinematic Birthday Experience

- Replaced the default Vite starter screen.
- Added the dark romantic visual system.
- Added the animated intro.
- Added the 3D heart, petals, particles, and camera movement.
- Added the birthday reveal section.
- Added the handwritten letter section.
- Added the finale scene.
- Added background music handling.
- Added reduced-motion, mobile, and WebGL fallback handling.

### 3. Heart Orientation Fix

The 3D heart initially appeared upside down.

Fix:

```js
geometry.rotateZ(Math.PI)
```

This flipped the heart into the correct orientation with the point at the bottom.

### 4. Music Investigation

The music path was correct, but no MP3 file existed in the project at the time.

The expected file remains:

```text
public/assets/music/birthday-song.mp3
```

### 5. Media Import and Removal

A user-provided media folder was temporarily processed:

- Images were converted and added to `public/assets/images`.
- Videos were converted to web-friendly MP4 files.
- Poster frames were generated.
- Gallery data was expanded.

At the user's request, all of that media was removed again. The source media folder is no longer part of the project.

### 6. Gallery Removal

The memories gallery was removed completely:

- `MemoriesSection` removed from the app.
- `PhotoCard` removed.
- `VideoCard` removed.
- Gallery data arrays removed.
- Gallery CSS removed.
- The hero scroll link now points to the letter section.
- Empty image/video asset folders remain available with `.gitkeep` files.

### 7. Animated Cake Added

A CSS-only animated birthday cake was added to the birthday reveal section:

- Two cake tiers.
- Frosting and sprinkles.
- Lit candle.
- Flickering flame animation.
- Warm glow.
- Floating animation.
- Sparkle accents.

### 8. Initial Drone Portrait Added

A particle-based drone portrait experience was integrated into the birthday website:

- Fixed local image path: `public/assets/images/drone-portrait.png`.
- Canvas pixel extraction.
- Adaptive particle counts.
- Heart-to-portrait particle morph.
- Particle-based recipient name.
- Romantic looping fireworks.
- In-memory processed data cache.

### 9. Drone Portrait Accuracy and Preview Rework

The drone portrait was reworked to prioritize exact image accuracy and add a development preview workflow:

- Added development-only Upload Image and Change Image controls.
- Added Original Image Preview and particle count display.
- Added Replay Animation, Fullscreen Preview, and Hide/Show Controls.
- Kept upload controls out of the production build.
- Added automatic loading of the fixed production portrait.
- Added local person segmentation for a clean drone-show cutout with a gold-oval fallback.
- Switched to direct Canvas API pixel extraction.
- Switched to complete pixel coverage: one particle per pixel of a downscaled image.
- Tuned the portrait to a gold dot-matrix drone-show style.
- Added GPU shader-based upward drone formation.
- Added orthographic camera fitting with aspect ratio preservation.
- Removed the intermediate heart and particle-name stages.
- Added a clear error state with no silent heart fallback.
- Moved fireworks outside the portrait rectangle.
- Moved the drone portrait to the first main section after the intro.
- Removed the hard-baked greeting from the image.
- Added a separate gold dot-matrix name greeting below the portrait, matching the drone-show reference.
- Added a soft oval night-sky fade and decorative sky rings.
- Removed the site footer at the user's request.
- Removed the additive glow layer that was causing noisy grain, and tuned point sizes for a cleaner portrait.
- Increased portrait framing and particle density for better clarity.

---

## Known Notes and Next Steps

### Required Before Sending

- Replace the placeholder name in `src/data/content.js`.
- Add the final music file at `public/assets/music/birthday-song.mp3`.
- Add the portrait image at `public/assets/images/drone-portrait.png`.
- Optionally update colors, letter text, and finale copy.

### Vite DevTools Prompt

Development may show a Vite DevTools authorization prompt:

```text
Authorize Vite DevTools
```

This is a local development tool prompt. To authorize:

1. Check the terminal output of `npm run dev`.
2. Find the Vite DevTools box with the one-time `auth code` or magic link.
3. Enter that code in the browser prompt or open the magic link.
4. Confirm authorization.

The code expires. If it expires, restart `npm run dev` and use the new code.

If Vite DevTools is not needed, remove the `devtools` block from `vite.config.js`.

### Gallery

The gallery was removed by request. Reintroducing it would require re-adding:

- A gallery section.
- Photo and video card components.
- Gallery data.
- Gallery styles.
- Media files under `public/assets/`.

### Drone Portrait

- The production portrait file is expected at `public/assets/images/drone-portrait.png`.
- If the file is missing or cannot be processed, a clear error is shown instead of a silent heart fallback.
- The image is processed locally in the browser with the Canvas API. No external image-processing API is used.
- The original image is never modified or uploaded to a server.
- Development mode provides upload, change image, original preview, replay, fullscreen, and hide/show controls.
- Upload controls are hidden in production.
- Finalize the chosen image by saving it manually at `public/assets/images/drone-portrait.png`.
- The portrait section is the first main section after the intro and starts automatically.
- The greeting is rendered below the portrait in matching gold drone dots.
- The site footer has been removed.

### Fonts

Google Fonts are loaded over the network. If the deployment environment or visitor has no network access to Google Fonts, the fallback serif/system fonts are used.

### Browser Autoplay

Even with the autoplay fallback code, browsers may require a user gesture. The first click or tap on the page will attempt to start the music.

---

## Available Scripts

```json
{
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

Commands:

```bash
npm run dev      # Start the development server
npm run lint     # Run Oxlint
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build
```

---

## Final Status

- Cinematic intro: complete.
- 3D heart scene: complete.
- Heart orientation: fixed.
- Music system: implemented, waiting for the user's MP3 file.
- Birthday reveal: complete.
- Animated cake with lit candle: complete.
- Letter section: complete.
- Drone portrait: complete, waiting for the final `drone-portrait.png` image.
- Drone portrait position: first section after the intro.
- Happy Birthday greeting: gold dot-matrix text below the portrait.
- Site footer: removed.
- Development upload/preview lab: complete.
- Production portrait auto-loading: complete.
- Gold/ivory luminance dot mapping: complete.
- GPU drone formation: complete.
- Romantic fireworks outside the portrait: complete.
- Finale: complete.
- Memories gallery: removed by request.
- Responsive layout: implemented.
- Reduced-motion support: implemented.
- WebGL fallback: implemented.
- Lint: passing.
- Production build: passing.

The project is a personal, frontend-only birthday gift. All displayed images, videos, and music are intended to be local assets provided by the project owner. The implemented drone portrait is for the fixed local portrait only and is not a public portrait generator.
