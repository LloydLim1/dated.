"use client";

import { Image, Line, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Vignette } from "@react-three/postprocessing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { CatmullRomCurve3, Group, InstancedMesh, Matrix4, Shape, Vector3 } from "three";

type SceneProps = {
  section: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLElement | null>;
  onReady: () => void;
  onFailure: () => void;
};

const places = [
  { x: -2.55, z: 1.15, color: "#bd755b" },
  { x: -.72, z: -.79, color: "#e0ad63" },
  { x: 2.52, z: -.51, color: "#79a69a" },
];
const route = new CatmullRomCurve3([
  new Vector3(-3.4, .035, 1.55),
  new Vector3(-2.55, .035, 1.15),
  new Vector3(-1.75, .035, 1.04),
  new Vector3(-.72, .035, -.79),
  new Vector3(.44, .035, -1.37),
  new Vector3(2.52, .035, -.51),
  new Vector3(3.13, .035, .75),
  new Vector3(1.35, .035, 1.49),
  new Vector3(-1.6, .035, 1.85),
  new Vector3(-3.4, .035, 1.55),
]);
const routeDots = route.getSpacedPoints(92);
const river = new Shape()
  .moveTo(-4.2, -.15)
  .bezierCurveTo(-2.2, -.7, -1.62, .18, -.2, 1.18)
  .bezierCurveTo(1.13, 2.02, 2.14, .92, 4.2, 1.31)
  .lineTo(4.2, .75)
  .bezierCurveTo(2.1, .4, 1.16, 1.45, .04, .68)
  .bezierCurveTo(-1.4, -.29, -2.12, -1.23, -4.2, -.65)
  .closePath();
const streets: [number, number, number][][] = [
  [[-4.1, .017, 2.18], [-2.4, .017, 1.8], [-.4, .017, 1.94], [2.02, .017, 1.3], [4.1, .017, 1.28]],
  [[-4.1, .017, -1.78], [-2.5, .017, -1.2], [-.4, .017, -.93], [2, .017, -.63], [4.1, .017, -.62]],
  [[-3.14, .017, -2.55], [-2.86, .017, -.7], [-2.2, .017, .53], [-2.05, .017, 2.55]],
  [[.49, .017, -2.55], [.32, .017, -1.2], [1.2, .017, -.05], [1.84, .017, 2.55]],
  [[-1.23, .017, -2.55], [-1.55, .017, -.92], [-.85, .017, .23], [-.45, .017, 2.55]],
  [[2.83, .017, -2.55], [2.7, .017, -.42], [3.26, .017, 2.55]],
];
const blocks = [
  [-3.62, -2.04], [-2.04, -2.06], [-1.66, -1.72], [-.75, -1.95], [.98, -2.03], [1.55, -1.92], [2.17, -2.05], [3.6, -2.03],
  [-3.67, -.98], [-3.45, .89], [-2.6, -.68], [-1.98, .57], [-.42, .34], [-.18, .72], [.56, .94], [1.2, .58], [2.62, .39], [3.66, .39],
  [-3.68, 1.85], [-2.79, 2.17], [-1.54, 1.96], [-.95, 2.25], [.35, 2.18], [2.4, 1.82], [2.83, 2.2], [3.62, 2.04],
];
const photos = [
  "/images/landing-cafe.webp",
  "/images/landing-museum.webp",
  "/images/landing-cinema.webp",
];
const insightBars = [
  { x: -2.41, z: -.75, height: .95, color: "#80aa8b" },
  { x: -1.69, z: -.68, height: 1.45, color: "#9bc3a5" },
  { x: -.96, z: -.58, height: 1.12, color: "#6b9a85" },
  { x: 1.65, z: -.17, height: 1.16, color: "#d19262" },
  { x: 2.36, z: .02, height: 1.64, color: "#e7b677" },
  { x: 3.08, z: .18, height: 1.27, color: "#b77b55" },
];

function Atlas() {
  return (
    <>
      <RoundedBox args={[8.54, .34, 5.46]} radius={.12} smoothness={3} position={[0, -.23, 0]}>
        <meshStandardMaterial color="#ac9370" roughness={.86} />
      </RoundedBox>
      <RoundedBox args={[8.46, .12, 5.38]} radius={.055} smoothness={3} position={[0, -.06, 0]}>
        <meshStandardMaterial color="#e7dfca" roughness={.96} />
      </RoundedBox>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .006, 0]}>
        <shapeGeometry args={[river, 24]} />
        <meshStandardMaterial color="#77a79f" roughness={.62} />
      </mesh>
      {streets.map((points, index) => (
        <Line key={index} points={points} color="#fffae7" lineWidth={index < 2 ? 2.8 : 1.65} />
      ))}
      {blocks.map(([x, z], index) => {
        const height = .065 + (index % 5) * .042;
        return (
          <mesh key={index} position={[x, height / 2, z]} rotation={[0, index % 3 * .12, 0]}>
            <boxGeometry args={[.24 + (index % 4) * .084, height, .19 + (index % 3) * .124]} />
            <meshStandardMaterial color={["#9cae89", "#b8bb94", "#cabb9c"][index % 3]} roughness={.86} />
          </mesh>
        );
      })}
    </>
  );
}

function PlaceMarker({ color }: { color: string }) {
  return (
    <>
      <mesh position={[0, .043, 0]}>
        <cylinderGeometry args={[.32, .34, .086, 28]} />
        <meshStandardMaterial color="#f6edd5" />
      </mesh>
      <mesh position={[0, .22, 0]}>
        <cylinderGeometry args={[.042, .072, .36, 14]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, .54, 0]}>
        <sphereGeometry args={[.215, 24, 16]} />
        <meshStandardMaterial color={color} roughness={.38} />
      </mesh>
      <mesh position={[0, .54, .205]}>
        <sphereGeometry args={[.075, 16, 12]} />
        <meshStandardMaterial color="#fff0cd" />
      </mesh>
    </>
  );
}

function PhotoPrint({ url }: { url: string }) {
  return (
    <>
      <RoundedBox args={[1.74, 1.74, .055]} radius={.045} smoothness={3}>
        <meshStandardMaterial color="#fff5df" />
      </RoundedBox>
      <Image url={url} scale={[1.55, 1.26]} position={[0, .12, .03]} color="#fff5e4" />
    </>
  );
}

function Voucher() {
  return (
    <>
      <RoundedBox args={[2.05, 1.08, .09]} radius={.075} smoothness={3}>
        <meshStandardMaterial color="#b6674e" roughness={.6} />
      </RoundedBox>
      <Line points={[[-.43, -.45, .055], [-.43, .45, .055]]} lineWidth={1.6} color="#f4d1ad" dashed dashSize={.048} gapSize={.045} />
      <mesh position={[.28, .05, .065]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[.22, .033, 8, 4]} />
        <meshStandardMaterial color="#fff0c8" />
      </mesh>
      <Line points={[[.05, -.29, .064], [.51, -.29, .064]]} lineWidth={1.5} color="#f4d1ad" />
    </>
  );
}

function ease(start: number, end: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function PaperCity({ section, stage, onReady, onFailure, compact }: SceneProps & { compact: boolean }) {
  const { gl, camera, invalidate } = useThree();
  const progress = useRef(0);
  const firstFrame = useRef(true);
  const dots = useRef<InstancedMesh>(null);
  const pins = useRef<Group>(null);
  const prints = useRef<Group>(null);
  const coins = useRef<Group>(null);
  const ticket = useRef<Group>(null);
  const businesses = useRef<Group>(null);
  const matrix = useMemo(() => new Matrix4(), []);

  useEffect(() => {
    const element = section.current;
    const visual = stage.current;
    if (!element || !visual) return;
    const chapters = [...element.querySelectorAll<HTMLElement>("[data-story-chapter]")];
    const stops = [...visual.querySelectorAll("[data-story-stop]")];
    let inView = false;
    let active = -1;
    let chapterEdges: number[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) invalidate();
    });
    observer.observe(visual);
    const contextLost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener("webglcontextlost", contextLost);
    gsap.registerPlugin(ScrollTrigger);
    const readingLine = () => {
      if (window.innerWidth > 760) return "55%";
      const line = Math.min(window.innerHeight * .76, Math.max(window.innerHeight * .53, visual.offsetHeight + 56));
      return `${line}px`;
    };
    const measureChapters = () => {
      const bounds = chapters.map((chapter) => chapter.getBoundingClientRect());
      const top = bounds[0].top;
      const length = Math.max(1, bounds[bounds.length - 1].bottom - top);
      chapterEdges = bounds.map((chapter) => (chapter.top - top) / length).concat(1);
    };
    const update = (self: ScrollTrigger) => {
      const scroll = self.progress;
      const next = chapterEdges.findIndex((edge) => edge > scroll);
      const current = next > 0 ? next - 1 : chapters.length - 1;
      const start = chapterEdges[current];
      const end = chapterEdges[current + 1];
      const phase = current + (scroll - start) / (end - start);
      progress.current = phase;
      if (current !== active) {
        chapters[active]?.removeAttribute("data-current");
        stops[active]?.removeAttribute("aria-current");
        chapters[current].setAttribute("data-current", "");
        stops[current].setAttribute("aria-current", "step");
        element.dataset.phase = String(current);
        active = current;
      }
      chapters.forEach((chapter, index) => {
        const offset = Math.max(-1, Math.min(1, index + .51 - phase));
        chapter.style.setProperty("--chapter-offset", String(offset));
      });
      visual.style.setProperty("--story-progress", String(scroll));
      if (inView) invalidate();
    };
    measureChapters();
    const trigger = ScrollTrigger.create({
      trigger: chapters[0],
      endTrigger: chapters[chapters.length - 1],
      start: () => `top ${readingLine()}`,
      end: () => `bottom ${readingLine()}`,
      onRefresh(self) {
        measureChapters();
        update(self);
      },
      onUpdate: update,
    });
    return () => {
      trigger.kill();
      observer.disconnect();
      gl.domElement.removeEventListener("webglcontextlost", contextLost);
      visual.style.removeProperty("--story-progress");
      delete element.dataset.phase;
      stops[active]?.removeAttribute("aria-current");
      chapters[active]?.removeAttribute("data-current");
      chapters.forEach((chapter) => chapter.style.removeProperty("--chapter-offset"));
    };
  }, [section, stage, gl, invalidate, onFailure]);

  useFrame(() => {
    const p = progress.current;
    const journal = ease(.86, 1.48, p);
    const reward = ease(1.82, 2.44, p);
    const business = ease(2.78, 3.44, p);
    const closing = ease(3.5, 3.94, p);
    const discover = ease(0, .93, p);
    const zoom = journal * (1 - business);
    const targetX = -.36 - .6 * zoom + 1.18 * reward * (1 - business);
    const targetY = -.42 + .64 * zoom + .37 * business * (1 - closing);
    const fit = Math.max(1, 1.17 / cameraAspect(gl.domElement));
    // Carry the camera across the atlas even between the individual effects.
    const orbit = .14 - p * .071;
    const x = 6.25 - 2.4 * discover - 1.35 * zoom + 1.35 * business;
    const z = 9.65 - 1.85 * discover - 1.7 * zoom + 1.48 * business;
    camera.position.set(
      targetX + (x * Math.cos(orbit) + z * Math.sin(orbit)) * fit,
      (7.85 - 2.8 * zoom + 1.23 * closing) * fit,
      (z * Math.cos(orbit) - x * Math.sin(orbit)) * fit,
    );
    camera.lookAt(targetX, targetY, 0);

    if (dots.current) {
      if (firstFrame.current) {
        routeDots.forEach(({ x, y, z }, index) => {
          dots.current?.setMatrixAt(index, matrix.makeTranslation(x, y, z));
        });
        dots.current.instanceMatrix.needsUpdate = true;
      }
      dots.current.count = Math.round(routeDots.length * (.08 + .64 * discover + .28 * closing));
    }
    pins.current?.children.forEach((pin, index) => {
      const appear = ease(index * .19, .22 + index * .22, p);
      const bounce = Math.sin(appear * Math.PI) * .22;
      const scale = (.25 + .75 * appear + bounce) * (1 - .72 * zoom);
      pin.scale.setScalar(scale);
    });
    prints.current?.children.forEach((photo, index) => {
      const fan = ease(.97 + index * .09, 1.48 + index * .11, p) * (1 - reward);
      photo.visible = fan > .003;
      photo.position.set(-1.02 + fan * (index - 1) * 1.38, .58 + fan * (1.07 - Math.abs(index - 1) * .33), .63 - index * .1);
      photo.scale.setScalar(.3 + .7 * fan);
      photo.rotation.z = (1 - index) * .25 * fan + (1 - fan) * .52;
    });
    const rewardVisibility = reward * (1 - business);
    coins.current?.children.forEach((coin, index) => {
      const travel = ease(1.95 + index * .055, 2.65 + index * .027, p);
      coin.visible = rewardVisibility > .015 && travel < .99;
      coin.position.set(-1.8 + travel * 2.85, .4 + Math.sin(travel * Math.PI) * 1.42 + index * .051, .95 - .58 * travel);
      coin.scale.setScalar(rewardVisibility);
      coin.rotation.set(Math.PI / 2, travel * 7 + index, .3);
    });
    if (ticket.current) {
      const appear = ease(2.22, 2.64, p) * (1 - business);
      ticket.current.visible = appear > .004;
      ticket.current.position.y = .55 + appear * .74;
      ticket.current.rotation.z = -.34 + appear * .24;
      ticket.current.scale.setScalar(.27 + .73 * appear);
    }
    businesses.current?.children.forEach((bar, index) => {
      const rise = ease(2.92 + index * .09, 3.44 + index * .09, p) * (1 - .72 * closing);
      bar.visible = rise > .003;
      bar.scale.y = Math.max(.003, rise);
    });
    if (firstFrame.current) {
      firstFrame.current = false;
      onReady();
    }
  });

  return (
    <>
      <color attach="background" args={["#1b382e"]} />
      <hemisphereLight args={["#fff6e5", "#436258", 2.0]} />
      <directionalLight position={[-4, 8, 5]} color="#ffedce" intensity={1.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.425, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color="#1b392f" roughness={.97} />
      </mesh>
      <Atlas />
      <instancedMesh ref={dots} args={[undefined, undefined, routeDots.length]} frustumCulled={false}>
        <sphereGeometry args={[.034, 8, 6]} />
        <meshBasicMaterial color="#b36647" />
      </instancedMesh>
      <group ref={pins}>
        {places.map(({ x, z, color }) => (
          <group key={color} position={[x, 0, z]}><PlaceMarker color={color} /></group>
        ))}
      </group>
      <group ref={prints} rotation={[-.12, .48, 0]}>
        {photos.map((url) => (
          <group key={url} visible={false}>
            <Suspense fallback={null}><PhotoPrint url={url} /></Suspense>
          </group>
        ))}
      </group>
      <group ref={coins}>
        {Array.from({ length: compact ? 6 : 11 }, (_, index) => (
          <mesh key={index} visible={false}>
            <cylinderGeometry args={[.14, .14, .05, 20]} />
            <meshStandardMaterial color="#ecb961" emissive="#dd8829" emissiveIntensity={compact ? .25 : 1.75} toneMapped={compact} metalness={.24} roughness={.35} />
          </mesh>
        ))}
      </group>
      <group ref={ticket} position={[1.02, 1.29, .4]} rotation={[-.1, .35, -.1]} visible={false}><Voucher /></group>
      <group ref={businesses}>
        {insightBars.map(({ x, z, height, color }) => (
          <group key={x} position={[x, 0, z]} visible={false}>
            <RoundedBox args={[.52, height, .49]} radius={.045} smoothness={2} position={[0, height / 2, 0]}>
              <meshStandardMaterial color={color} />
            </RoundedBox>
          </group>
        ))}
      </group>
      {!compact && (
        <EffectComposer multisampling={0} resolutionScale={.6}>
          <Bloom mipmapBlur luminanceThreshold={1.05} intensity={.65} />
          <DepthOfField focusDistance={0} focalLength={.22} bokehScale={.55} target={[0, .85, .45]} />
          <Vignette offset={.22} darkness={.44} />
        </EffectComposer>
      )}
    </>
  );
}

function cameraAspect(canvas: HTMLCanvasElement) {
  return canvas.width / Math.max(1, canvas.height);
}

export default function LandingStoryScene(props: SceneProps) {
  const [compact, setCompact] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px), (pointer: coarse)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <Canvas
      frameloop="demand"
      dpr={compact ? 1 : [1, 1.5]}
      camera={{ fov: 40, near: .1, far: 80, position: [5.85, 7.05, 8.25] }}
      gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
    >
      <PaperCity compact={compact} {...props} />
    </Canvas>
  );
}
