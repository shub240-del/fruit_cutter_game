# AirSlice • Fruit Frenzy

## Webcam edition

Download and extract [AirSlice-Windows.zip](./AirSlice-Windows.zip), then run `Start-AirSlice.cmd`. The launcher uses Python 3.7+ for localhost when available and otherwise opens the standalone HTML. You can also download `AirSlice-Webcam.html` and open it directly in Chrome or Edge. The original single-file build is in `standalone/AirSlice.html`.

## Next.js edition

Extract this folder before launching. Install Node.js 22 or 24 LTS if needed.
On Windows, double-click Play.cmd. Elsewhere run node serve.mjs and open the printed local address. Keep the terminal open while playing. No npm install is needed to play the included build. Opening index.html directly will not work.

Choose Play with camera and allow video. Keep one hand in the frame, fingers upright, with light facing your hand. Hold your open palm for about a second, then sweep your index fingertip across fruit. If the cursor disappears, move your hand back into view. Hold up your palm at the result screen to replay within 30 seconds. Going home or hiding the tab stops the camera. Mouse movement or touch swipes work in pointer mode. Escape pauses or resumes a round.

The game uses local video inference and stores only the best score in localStorage. Each fruit is worth 10 points, with a multiplier up to 5 for consecutive cuts within 620 ms. Bombs deduct 20 points with a floor of zero.

## Source
Run npm ci, npm test, npm run dev for development. npm run build refreshes the static out directory. For online use, serve the contents of out at the root of an HTTPS origin. Camera permission requires a secure origin or loopback. Blender 4.3 can regenerate the transparent 3D sprites via blender -b -P models.py from this directory.

## Components and checks
Next.js, React, Lucide, Bungee and Outfit. TensorFlow.js WASM backend with the MediaPipe Hands lite detector and landmark models from https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/detector/lite/1 and https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/landmark/lite/1. Model files are bundled for local use.
Browser QA used a moving crop of the MediaPipe right_hands.jpg test image as a video stream to check palm start, tracking and scoring. That feed is excluded from the release. Physical webcam performance, Windows auto-launch and phone touch input remain unverified.
