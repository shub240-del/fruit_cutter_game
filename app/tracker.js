import * as tf from "@tensorflow/tfjs-core";
import { setWasmPaths } from "@tensorflow/tfjs-backend-wasm";
import {
  createDetector,
  SupportedModels,
} from "@tensorflow-models/hand-pose-detection";
let init;
export async function makeTracker() {
  if (!init) {
    setWasmPaths("/");
    init = tf.setBackend("wasm");
  }
  await init;
  const model = await createDetector(SupportedModels.MediaPipeHands, {
    runtime: "tfjs",
    modelType: "lite",
    maxHands: 1,
    detectorModelUrl: "/detector/model.json",
    landmarkModelUrl: "/landmark/model.json",
  });
  const frame = document.createElement("canvas");
  const ctx = frame.getContext("2d", { willReadFrequently: true });
  return {
    close: () => model.dispose(),
    async read(video) {
      const scale = Math.min(
        352 / Math.max(video.videoWidth, video.videoHeight),
        1,
      );
      if (
        frame.width !== Math.round(scale * video.videoWidth) ||
        frame.height !== Math.round(scale * video.videoHeight)
      ) {
        frame.width = Math.round(scale * video.videoWidth);
        frame.height = Math.round(scale * video.videoHeight);
      }
      ctx.drawImage(video, 0, 0, frame.width, frame.height);
      const [h] = await model.estimateHands(frame);
      return h?.keypoints.map((p) => ({
        x: p.x / frame.width,
        y: p.y / frame.height,
      }));
    },
  };
}
