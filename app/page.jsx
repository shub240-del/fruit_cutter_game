"use client";
import { useEffect, useState, useRef } from "react";
import {
  Camera,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  MousePointer2,
  Trophy,
  CircleHelp,
  X,
  Pause,
  Play,
  Hand,
  Timer,
  House,
} from "lucide-react";
import { round, names } from "./play";

function scenery() {
  return (
    <div className="sky" aria-hidden>
      <div className="grid" />
      {Array.from({ length: 115 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 41.374) % 100) + "%",
            top: ((i * i * 23.379) % 98) + "%",
            animationDelay: -i * 0.17 + "s",
          }}
        />
      ))}
    </div>
  );
}
const sky = scenery();
const decor = (
  <div className="decor" aria-hidden>
    {names.map((n, i) => (
      <div
        className={"piece " + n}
        key={n}
        style={{ animationDelay: -i * 0.71 + "s" }}
      >
        <img src={"/" + n + ".png"} alt="" />
      </div>
    ))}
  </div>
);
export default function Game() {
  const [view, set] = useState("home"),
    [best, record] = useState(0),
    [score, points] = useState(0),
    [time, clock] = useState(60),
    [audio, mute] = useState(true),
    [full, expand] = useState(false),
    [msg, message] = useState(""),
    [tracking, track] = useState(false);
  const canvas = useRef(),
    video = useRef(),
    cursor = useRef(),
    r = useRef({ state: "home", sound: true, id: 0 }).current;
  function show(v) {
    r.state = v;
    set(v);
  }
  function beep(f) {
    if (!r.sound || !r.audio) return;
    let a = r.audio,
      o = a.createOscillator(),
      g = a.createGain();
    o.connect(g);
    g.connect(a.destination);
    o.frequency.value = f;
    o.frequency.exponentialRampToValueAtTime(f * 1.55, a.currentTime + 0.13);
    g.gain.value = 0.09;
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.17);
    o.start();
    o.stop(a.currentTime + 0.18);
  }
  function stop() {
    r.id++;
    clearTimeout(r.deadline);
    if (video.current) video.current.srcObject = null;
    r.busy = false;
    r.stream?.getTracks().forEach((t) => t.stop());
    r.stream = null;
    r.model?.close();
    r.model = null;
    r.cam = false;
    r.game = null;
    track(false);
  }
  function home() {
    stop();
    show("home");
  }
  function fail(e) {
    const stage = r.state;
    const reasons = {
      NotFoundError: "No camera detected. Open this link in Chrome on your phone or computer. A remote browser may have no webcam.",
      NotAllowedError: "Check camera permission for this site and for your browser in device settings. Then retry.",
      NotReadableError: "Camera busy or unavailable. Close other camera apps and check your camera privacy switch.",
      secure: "Open this page directly in a browser over HTTPS to use your camera.",
      blocked: "This preview blocks camera access. Open the game in a separate Chrome or Safari tab.",
      ended: "Camera disconnected. Check the camera and try again.",
      permissionTimeout: "No camera response. Open this link in Chrome or Safari and allow camera access when prompted.",
      videoTimeout: "The camera did not deliver video. Close other camera apps and try again.",
      tracker: "Hand tracking did not load. Check your connection and retry in a current browser.",
    };
    stop();
    show("error");
    message(reasons[e.message] || (stage === "tracking" ? reasons.tracker : reasons[e.name]) ||
      (stage === "loading" || stage === "preview" ? reasons.videoTimeout : reasons.tracker));
  }
  function start() {
    points(0);
    clock(60);
    r.game = round(
      canvas.current,
      beep,
      (p, t) => {
        points(p);
        clock(t);
      },
      (p) => {
        show("end");
        r.game = null;
        beep(530);
        r.hold = 0;
        r.until = performance.now() + 30000;
        if (p > r.best) {
          r.best = p;
          record(p);
          try {
            localStorage.setItem("airslice", p);
          } catch {}
        }
      },
    );
    show("playing");
    beep(380);
  }
  async function launch(cam) {
    if (window.AudioContext) {
      r.audio ??= new AudioContext();
      r.audio.resume().catch(() => {});
    }
    stop();
    r.cam = cam;
    const id = r.id;
    if (!cam) return start();
    function stage(name, duration, reason) {
      clearTimeout(r.deadline);
      show(name);
      r.deadline = setTimeout(() => {
        if (id === r.id) fail(Error(reason));
      }, duration);
    }
    stage("loading", 25000, "permissionTimeout");
    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
        throw Error("secure");
      if (document.featurePolicy?.allowsFeature?.("camera") === false)
        throw Error("blocked");
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: { ideal: "user" } },
          audio: false,
        });
      } catch (e) {
        if (id !== r.id) return;
        if (!["OverconstrainedError", "NotFoundError"].includes(e.name)) throw e;
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      if (id !== r.id) return stream.getTracks().forEach((t) => t.stop());
      r.stream = stream;
      stream.getVideoTracks()[0].onended = () => {
        if (id === r.id) fail(Error("ended"));
      };
      stage("preview", 10000, "videoTimeout");
      const player = video.current;
      player.hidden = false;
      player.muted = true;
      player.playsInline = true;
      player.srcObject = stream;
      await player.play();
      if (id !== r.id) return;
      stage("tracking", 45000, "tracker");
      const { makeTracker } = await import("./tracker");
      if (id !== r.id) return;
      const model = await makeTracker();
      if (id !== r.id) return model.close();
      clearTimeout(r.deadline);
      r.model = model;
      r.hold = 0;
      r.last = -1;
      show("ready");
    } catch (e) {
      if (id === r.id) fail(e);
    }
  }
  function pause() {
    if (r.state === "playing") {
      r.game.clear();
      show("paused");
      r.hold = 0;
    } else if (r.state === "paused") show("playing");
  }
  useEffect(() => {
    r.best = 0;
    try {
      r.best = Number(localStorage.getItem("airslice")) || 0;
      record(r.best);
    } catch {}
    let raf,
      last = performance.now();
    async function loop(t) {
      raf = requestAnimationFrame(loop);
      const elapsed = (t - last) / 1000,
        dt = Math.min(0.12, elapsed);
      last = t;
      if (r.cam && r.state === "end" && t > r.until) {
        home();
        return;
      }
      const v = video.current;
      if (r.state === "playing") r.game.frame(dt, t, elapsed);
      if (
        !r.busy &&
        r.model &&
        v.readyState >= 2 &&
        v.currentTime !== r.last &&
        t - (r.detect || 0) > 32
      ) {
        r.last = v.currentTime;
        r.detect = t;
        let hand;
        const id = r.id;
        r.busy = true;
        try {
          hand = await r.model.read(v);
        } catch (e) {
          if (id === r.id) fail(e);
          return;
        } finally {
          if (id === r.id) r.busy = false;
        }
        if (id !== r.id) return;
        t = performance.now();
        track(!!hand);
        if (hand) {
          const clamp = (n) => Math.min(1, Math.max(0, (n - 0.1) / 0.8));
          const x = clamp(1 - hand[8].x) * innerWidth,
            y = clamp(hand[8].y) * innerHeight;
          cursor.current.style.transform = "translate(" + x + "px," + y + "px)";
          if (r.state === "playing") r.game.move(x, y, t);
          else {
            const palm = [8, 12, 16, 20].every(
              (i) => hand[i].y < hand[i - 2].y,
            );
            if (!palm) r.hold = 0;
            else if (!r.hold) r.hold = t;
            else if (t - r.hold > 800) {
              r.hold = 0;
              r.state === "paused" ? pause() : start();
            }
          }
        } else {
          r.hold = 0;
          r.game?.clear();
        }
      }
      
    }
    function key(e) {
      if (e.code === "Escape") {
        if (r.state === "playing" || r.state === "paused") pause();
        else home();
      }
    }
    function hidden() {
      if (document.hidden) {
        if (r.cam) home();
        else if (r.state === "playing") pause();
      }
    }
    function fullscreen() {
      expand(!!document.fullscreenElement);
    }
    raf = requestAnimationFrame(loop);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("fullscreenchange", fullscreen);
    window.addEventListener("pagehide", home);
    return () => {
      cancelAnimationFrame(raf);
      stop();
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("fullscreenchange", fullscreen);
      window.removeEventListener("pagehide", home);
    };
  }, []);
  const active = ["playing", "paused"].includes(view);
  return (
    <main>
      {sky}
      <canvas
        hidden={!active}
        ref={canvas}
        onPointerMove={(e) => {
          if (!r.cam && r.state === "playing")
            r.game.move(e.clientX, e.clientY, performance.now());
        }}
        onPointerLeave={() => {
          if (!r.cam) r.game?.clear();
        }}
      />
      <video
        autoPlay
        muted
        style={{ zIndex: 2 }}
        playsInline
        ref={video}
        hidden={!r.cam || view === "loading"}
      />
      <div className="cursor" ref={cursor} hidden={!tracking || !r.cam} />
      <header>
        {active ? (
          <div className="hud">
            {score} pts <Timer size={20} />
            {time}s
          </div>
        ) : (
          <div className="brand">
            <b />
            AirSlice
          </div>
        )}
        <nav>
          {!active && (
            <span className="best">
              <Trophy size={18} />
              Best <strong>{best}</strong>
            </span>
          )}
          <button
            aria-label={audio ? "Mute" : "Unmute"}
            onClick={() => mute((r.sound = !audio))}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="screen"
            aria-label="Toggle fullscreen"
            onClick={() => {
              (full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen?.()
              )?.catch(() => message("Fullscreen unavailable"));
            }}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
          {active && (
            <button aria-label="Pause or resume" onClick={pause}>
              {view === "paused" ? <Play /> : <Pause />}
            </button>
          )}
          {view !== "home" && (
            <button aria-label="Exit to menu" onClick={home}>
              <House />
            </button>
          )}
        </nav>
      </header>
      {view === "home" ? (
        <>
          {decor}
          <section>
            <h1 aria-label="Fruit Frenzy">
              <span data-text="Fruit">Fruit</span>
              <span data-text="Frenzy">Frenzy</span>
            </h1>
            <p>Slice fruit with your hands. Dodge the bombs.</p>
            <button className="primary" onClick={() => launch(true)}>
              <Camera />
              Play with camera
            </button>
            <button className="alt" onClick={() => launch(false)}>
              <MousePointer2 />
              Use mouse or touch
            </button>
          </section>
          <button className="help" onClick={() => show("help")}>
            <CircleHelp />
            How to play
          </button>
        </>
      ) : view === "playing" ? (
        r.cam && !tracking && <aside>Show your hand to the camera</aside>
      ) : (
        <article>
          {view === "help" && (
            <>
              <h2>How to play</h2>
              <p>
                Allow camera access and hold up an open palm to start. Swipe
                your index finger through flying fruit, or use your mouse or
                finger on the screen.
              </p>
              <p>
                You have 60 seconds. Each fruit earns 10 points. Chain quick
                slices for up to 5× points. Bombs cost 20 points.
              </p>
              <p>Camera video stays on this device.</p>
              <button className="primary" onClick={home}>
                Got it
              </button>
            </>
          )}
          {["loading", "preview", "tracking"].includes(view) && (
            <>
              <Camera size={50} />
              <h2 aria-live="polite">
                {view === "loading" ? "Camera permission" : view === "preview" ? "Starting video" : "Loading hand tracking"}
              </h2>
              <p>
                {view === "loading"
                  ? "Tap Allow. No prompt? Open this link in Chrome or Safari."
                  : view === "preview" ? "Waiting for live video…" : "Camera connected. Video stays on your device."}
              </p>
              <button onClick={home}>
                <X />
                Cancel
              </button>
            </>
          )}
          {view === "error" && (
            <>
              <h2>Setup stopped</h2>
              <p>{msg}</p>
              <button className="primary" onClick={() => launch(true)}>
                Try again
              </button>
              <button className="alt" onClick={() => launch(false)}>
                Use mouse or touch
              </button>
            </>
          )}
          {view === "ready" && (
            <>
              <Hand size={56} />
              <h2>{tracking ? "Hand detected" : "Show your palm"}</h2>
              <p>
                Hold your open hand up for a second to start. Swipe with your
                index finger to slice.
              </p>
            </>
          )}
          {active && <h2>Paused</h2>}
          {view === "end" && (
            <>
              <h2>Time’s up!</h2>
              <p>{score} points</p>
            </>
          )}
          {["paused", "end"].includes(view) && (
            <>
              <button className="primary" onClick={active ? pause : start}>
                {active ? "Resume" : "Play again"}
              </button>
              {r.cam && <p>Or hold up an open palm for a second.</p>}
              <button className="alt" onClick={home}>
                Main menu
              </button>
            </>
          )}
        </article>
      )}
    </main>
  );
}
