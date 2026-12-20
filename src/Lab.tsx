import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import * as T from "three";
import { labs, num } from "./data";
import { useUI } from "./engine";
function experiment(canvas: HTMLCanvasElement, id: number, lite: boolean) {
  let x = 0.5,
    y = 0.5,
    time = 0,
    dirty = true;
  canvas.width = 1000;
  canvas.height = 620;
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width;
    y = (e.clientY - r.top) / r.height;
    dirty = true;
  };
  canvas.onpointermove = canvas.onpointerdown = move;
  let draw: () => void,
    dispose = () => {};
  if ((id === 2 || id === 4) && canvas.getContext("webgl2")) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true }),
      scene = new T.Scene(),
      cam = new T.PerspectiveCamera(42, 1000 / 620, 0.1, 10);
    cam.position.z = 4;
    const geo =
      id === 2
        ? new T.TorusKnotGeometry(0.76, 0.22, 180, 15)
        : new T.PlaneGeometry(6, 4);
    const mat = new T.ShaderMaterial({
      uniforms: { mouse: { value: new T.Vector2() }, time: { value: 0 } },
      wireframe: id === 2,
      vertexShader: `varying vec2 v;uniform vec2 mouse;uniform float time;void main(){v=uv;vec3 p=position;${id === 2 ? "p+=normal*.26*sin(position.y*mouse.x*16.+time);" : ""}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 v;uniform vec2 mouse;uniform float time;void main(){vec2 p=(v-mouse)*vec2(1.6,1.);float f=sin(length(p)*36.-time*3.+sin(p.x*12.)*3.+cos(p.y*9.+time)*4.);gl_FragColor=vec4(mix(vec3(.02,.04,.09),vec3(.47,.85,1.),${id === 2 ? "v.x+.25" : "pow(.5+.5*f,5.)"}),1.);}`,
    });
    const mesh = new T.Mesh(geo, mat);
    scene.add(mesh);
    draw = () => {
      mat.uniforms.time.value = time;
      mat.uniforms.mouse.value.set(x, 1 - y);
      if (id === 2) mesh.rotation.set(y * 4, x * 4 + time * 0.18, 0);
      renderer.render(scene, cam);
    };
    dispose = () => {
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  } else {
    const c = canvas.getContext("2d")!,
      img = new Image();
    img.src = "/world.jpg";
    img.onload = () => (dirty = true);
    const points = Array.from({ length: 900 }, (_, i) => ({
      x: (i * 127.57) % 1000,
      y: (i * 89.92) % 620,
      v: 0,
      w: 0,
    }));
    draw = () => {
      c.fillStyle = id === 5 ? "#05060735" : "#050609";
      c.fillRect(0, 0, 1000, 620);
      c.fillStyle = "#ade7ff";
      const a = x * 1000,
        b = y * 620;
      if (id === 1 && img.naturalWidth) {
        for (let i = 0; i < 620; i += 2) {
          const d = i - b;
          c.drawImage(
            img,
            0,
            (img.height * i) / 620,
            img.width,
            (img.height * 2) / 620,
            -60 +
              55 *
                Math.cos(d * 0.06 + time * 3 + x * 10) *
                Math.exp((-d * d) / 27000),
            i,
            1120,
            2,
          );
        }
        return;
      }
      if (id === 3) {
        c.font = "bold 120px sans-serif";
        for (let j = 0; j < 6; j++)
          Array.from("INTERFACE").forEach((l, i) => {
            const d = Math.hypot(i * 102 + 65 - a, j * 105 + 60 - b);
            c.fillStyle = `hsl(200 78% ${88 - j * 10}%)`;
            c.fillText(
              l,
              i * 102 + 45,
              100 +
                j * 105 -
                96 * Math.exp((-d * d) / 29000) +
                7 * Math.sin(time + i),
            );
          });
        return;
      }
      if (id === 2 || id === 4) {
        for (let i = 0; i < 4800; i++) {
          const t = i * 0.053,
            r = 180 + 48 * Math.cos(i * 0.004 * x * 7 + time);
          c.fillRect(
            500 + Math.sin(t) * r,
            310 + Math.cos(t) * r * Math.sin(i * 0.006 + y * 4),
            2,
            2,
          );
        }
        return;
      }
      points.forEach((p, i) => {
        const dx = a - p.x,
          dy = b - p.y,
          r = dx * dx + dy * dy + 360,
          f = id === 5 ? 47 / r : (-115 / r) * Math.exp(-r / 15000);
        p.v =
          (p.v +
            dx * f +
            (id === 5 ? -0.003 * dy : (((i * 127.57) % 1000) - p.x) * 0.014)) *
          (id === 5 ? 0.993 : 0.91);
        p.w =
          (p.w +
            dy * f +
            (id === 5 ? 0.003 * dx : (((i * 89.92) % 620) - p.y) * 0.014)) *
          (id === 5 ? 0.993 : 0.91);
        p.x += p.v;
        p.y += p.w;
        if (Math.abs(p.x - 500) > 740 || Math.abs(p.y - 310) > 510) {
          p.x = 500;
          p.y = 310;
          p.v = p.w = 0;
        }
        c.fillRect(p.x, p.y, 3.2, 3.2);
      });
    };
  }
  const tick = (_: number, dt: number) => {
    if (document.hidden || (lite && !dirty)) return;
    time += Math.min(dt, 40) / 1000;
    draw();
    dirty = false;
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    canvas.onpointermove = canvas.onpointerdown = null;
    dispose();
  };
}
export default function Lab() {
  const id = useUI((s) => s.lab),
    lite = useUI((s) => s.lite),
    [reset, set] = useState(0),
    ref = useRef<HTMLCanvasElement>(null!);
  useEffect(() => experiment(ref.current, id, lite), [reset, id, lite]);
  return (
    <div className="page laboratory">
      <div>
        <h1>Playground.</h1>
        {labs.map(([s], i) => (
          <button
            className="lablink"
            aria-pressed={id === i}
            onClick={() => useUI.setState({ lab: i })}
            key={s}
          >
            <small className="mono">{num(i)}</small>
            {s}
          </button>
        ))}
      </div>
      <div>
        <canvas
          data-cursor="Play"
          aria-label={labs[id][0]}
          key={id + "-" + reset}
          ref={ref}
        />
        <p>{labs[id][1]}</p>
        <small>{labs[id][2]}</small>
        <div className="filters">
          <button onClick={() => set(reset + 1)}>Reset ↺</button>
          {document.fullscreenEnabled && (
            <button onClick={() => ref.current.requestFullscreen()}>
              Fullscreen ↗
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
