"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  useMemo,
  useRef,
  RefObject,
  useState,
  useEffect,
  Component,
  ReactNode,
} from "react";
import { stories } from "@/lib/definitions";
import { Play, Pause, ArrowRight, Volume2, VolumeX } from "lucide-react";
import { field } from "./field";
import { Box, Maximize2, Minimize2 } from "lucide-react";
import { model } from "./models";
import { Vector3, MathUtils } from "three";
import { Rotate3D, RotateCcw } from "lucide-react";

type Scene = ReturnType<typeof model>;
function Display({
  scene,
  focus,
  pins,
  playing,
  magnify,
}: {
  scene: Scene;
  playing: boolean;
  magnify: boolean;
  focus: number;
  pins: RefObject<(HTMLButtonElement | null)[]>;
}) {
  const center = useMemo(() => new Vector3(0, 1, 0), []);
  const target = focus === -1 ? center : scene.points[focus].position;
  const elapsed = useRef(0);
  useFrame(({ size, camera, invalidate }, dt) => {
    const moving =
      playing && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (moving) {
      invalidate();
      elapsed.current += Math.min(0.12, dt);
    }
    scene.animate(elapsed.current, focus);
    dt = Math.min(dt, 0.12);
    const factor = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : 1 - Math.exp(-dt * 6);
    const zoom =
      Math.min((size.width / size.height) * 0.87, 1.04) *
      (focus < 0 ? 1 : 1.32) *
      (magnify ? 1.24 : 1);
    const angle =
      (focus < 0 ? 0 : MathUtils.clamp(target.x * 0.24, -0.46, 0.46)) +
      0.17 * Math.sin(elapsed.current * 0.42);
    camera.zoom = MathUtils.lerp(camera.zoom, zoom, factor);
    camera.updateProjectionMatrix();
    const offset = new Vector3(
      -target.x,
      1 - target.y,
      -target.z,
    ).multiplyScalar(0.78);
    scene.group.rotation.set(
      0,
      MathUtils.lerp(scene.group.rotation.y, angle, factor),
      0,
    );
    offset.applyQuaternion(scene.group.quaternion);
    scene.group.position.lerp(offset, factor);
    camera.updateMatrixWorld();
    scene.points.forEach(({ position }, i) => {
      const pin = pins.current[i];
      if (!pin) return;
      const p = position
        .clone()
        .applyQuaternion(scene.group.quaternion)
        .add(scene.group.position)
        .project(camera);
      pin.style.transform =
        "translate(-50%,-50%) translate(" +
        ((p.x + 1) * size.width) / 2 +
        "px," +
        ((1 - p.y) * size.height) / 2 +
        "px)";
      pin.style.visibility =
        Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.94 ? "visible" : "hidden";
    });
    if (
      Math.abs(scene.group.rotation.y - angle) > 0.001 ||
      Math.abs(zoom - camera.zoom) > 0.01 ||
      scene.group.position.distanceTo(offset) > 0.001
    )
      invalidate();
  });
  return (
    <>
      <hemisphereLight intensity={1.95} color="#fffaff" groundColor="#bbcbff" />
      <directionalLight
        position={[3, 7, 4]}
        intensity={2.55}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.025}
      />
      <directionalLight
        position={[-4, 3, -4]}
        color="#93dcff"
        intensity={1.7}
      />
      <pointLight
        color={scene.outdoor ? "#90fff6" : "#ffc277"}
        position={[-1, 3, 1]}
        intensity={3.2}
        distance={5}
      />
      <primitive object={scene.group} />
      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.29}
        maxPolarAngle={1.52}
      />
    </>
  );
}
const fallback = (
  <div className="noModel">
    3D unavailable on this device. Read the full case and explore the two points
    below.
  </div>
);
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? fallback : this.props.children;
  }
}
export default function Stage({ id }: { id: string }) {
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const scene = useMemo(() => model(id), [id]);
  const [focus, set] = useState(-1),
    [reset, again] = useState(0);
  useEffect(() => () => scene.dispose(), [scene]);
  const story = stories[id];
  const [photo, showPhoto] = useState(false);
  const [inspect, explain] = useState(false);
  const [magnify, zoom] = useState(false);
  const frames = field[id];
  const [playing, play] = useState(false);
  const [beat, step] = useState(0);
  const lines = [story.opening, story.turn, story.challenge];
  function jump(i: number) {
    explain(false);
    step(i);
    set(i === 2 ? -1 : i);
  }
  const player = useRef<HTMLAudioElement>(null);
  const [muted, mute] = useState(false);
  const [silent, fallbackMode] = useState(false);
  const running = useRef(false);
  const sequence = useRef(0);
  const pausedAt = useRef(-1);
  function pause(resume = false) {
    sequence.current++;
    running.current = false;
    player.current?.pause();
    pausedAt.current = resume ? beat : -1;
    play(false);
  }
  useEffect(() => {
    const audio = player.current;
    return () => {
      audio?.pause();
      running.current = false;
    };
  }, []);
  function start(n: number, resume = false) {
    const audio = player.current;
    if (!audio) return;
    const request = ++sequence.current;
    running.current = true;
    pausedAt.current = -1;
    fallbackMode(false);
    play(true);
    jump(n);
    if (!resume) audio.src = "/narration/" + id + "-" + n + ".mp3";
    audio.muted = muted;
    audio.play().catch(() => {
      if (running.current && request === sequence.current) fallbackMode(true);
    });
  }
  function advance() {
    if (!running.current) return;
    if (beat === 2) pause();
    else start(beat + 1);
  }
  useEffect(() => {
    if (!silent || !playing) return;
    const timer = window.setTimeout(() => {
      if (beat === 2) {
        running.current = false;
        play(false);
      } else jump(beat + 1);
    }, 7000);
    return () => clearTimeout(timer);
  }, [silent, playing, beat]);
  const choose = (i: number) => {
    pause();
    jump(i);
    if (i === focus) set(-1);
    else explain(true);
  };
  return (
    <div className="exhibit">
      <div className="model" data-photo={photo} data-outdoor={scene.outdoor}>
        <div className="diorama" inert={photo}>
          <Boundary>
            <Canvas
              key={reset}
              frameloop="demand"
              shadows
              camera={{
                position: [3.5, 5.6, 9.5],
                fov: 31,
                near: 0.1,
                far: 60,
              }}
              dpr={[1, 2]}
              fallback={fallback}
            >
              <Display
                magnify={magnify}
                playing={playing && !photo}
                scene={scene}
                focus={focus}
                pins={pins}
              />
            </Canvas>
          </Boundary>
          {scene.points.map((_, i) => (
            <button
              key={i}
              ref={(el) => {
                pins.current[i] = el;
              }}
              className="scenePin"
              aria-label={"Explore point " + (i + 1)}
              aria-pressed={focus === i}
              onClick={() => choose(i)}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="recenter"
            aria-label="Reset view"
            onClick={() => {
              pause();
              fallbackMode(false);
              step(0);
              set(-1);
              zoom(false);
              again((n) => n + 1);
            }}
          >
            <RotateCcw size={19} />
          </button>
          <span>
            <Rotate3D size={19} /> Drag to rotate
          </span>
          <button
            className="closeLook"
            aria-label={magnify ? "Zoom out" : "Zoom in"}
            aria-pressed={magnify}
            onClick={() => zoom(!magnify)}
          >
            {magnify ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
        {photo && (
          <figure className="casePhoto" key={beat}>
            <img alt={frames[beat]} src={`/field/${id}-${beat + 1}.webp`} />
            <figcaption>{frames[beat]}</figcaption>
          </figure>
        )}
      </div>
      <div className="fieldStrip" role="group" aria-label="Explore the problem">
        <button aria-pressed={!photo} onClick={() => showPhoto(false)}>
          <Box size={19} />
          3D
        </button>
        {frames.map((caption, i) => (
          <button
            key={caption}
            aria-label={`View illustration ${i + 1}. ${caption}`}
            aria-pressed={photo && beat === i}
            onClick={() => {
              pause();
              jump(i);
              showPhoto(true);
            }}
          >
            <img src={`/field/${id}-${i + 1}.webp`} alt="" />
            <b>0{i + 1}</b>
          </button>
        ))}
      </div>
      <div className="generatedLabel">AI-generated illustrations</div>
      <div className="storyDeck">
        <audio
          ref={player}
          preload="none"
          onEnded={advance}
          onError={() => {
            if (running.current) fallbackMode(true);
          }}
        />
        <div className="storyControls">
          <button
            className="storyPlay"
            onClick={() => {
              if (playing) pause(!silent);
              else if (pausedAt.current === beat) start(beat, true);
              else start(beat === 2 ? 0 : beat);
            }}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
            {playing ? "Pause" : "Play story"}
          </button>
          <button
            className="voiceToggle"
            aria-label={muted ? "Unmute narration" : "Mute narration"}
            onClick={() => {
              if (player.current) player.current.muted = !muted;
              mute(!muted);
            }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <div className="sceneNotes">
            {lines.map((line, i) => (
              <button
                key={i}
                aria-label={"Story part " + (i + 1)}
                aria-pressed={beat === i}
                onClick={() => {
                  pause();
                  jump(i);
                }}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          <button
            aria-label="Next story part"
            onClick={() => {
              pause();
              jump((beat + 1) % 3);
            }}
          >
            <ArrowRight size={19} />
          </button>
        </div>
        {silent && (
          <small role="status">
            Audio unavailable. Continuing with captions.
          </small>
        )}
        <div key={beat} className="dialogue" aria-live="polite">
          <small>
            {inspect && focus >= 0
              ? "Look closer"
              : ["The moment", "The twist", "Your move"][beat]}
          </small>
          <p>
            {inspect && focus >= 0 ? scene.points[focus].text : lines[beat]}
          </p>
        </div>
      </div>
    </div>
  );
}
