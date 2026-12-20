import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import * as T from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { frame, useUI, step, band } from "./engine";

const low = innerWidth < 760 || navigator.hardwareConcurrency < 5,
  high = !low && navigator.hardwareConcurrency >= 10;
const path = new T.CatmullRomCurve3(
  [
    [0, 0, 6],
    [0.15, 0.05, 4.6],
    [0.25, 0, 1.4],
    [-1, 0.3, 4],
    [1, 0.4, 6],
    [1.6, 0, 4.6],
    [-1, -0.3, 5],
    [0.6, 0.2, 6],
    [-1, 0, 5],
    [0.5, 0.2, 6],
    [1, 0, 5.4],
    [0, 0, 6],
  ].map((v) => new T.Vector3(...v)),
);
function crystal() {
  const pos: number[] = [],
    uv: number[] = [],
    axis: number[] = [];
  const edge = [
    [190, 23],
    [213, 98],
    [245, 181],
    [204, 235],
    [155, 317],
    [122, 214],
    [96, 157],
    [149, 85],
  ];
  for (const side of [1, -1]) {
    const rings = [0, 0.55, 1].map((s, k) =>
      edge.map(
        ([x, y], i) =>
          new T.Vector3(
            ((x - 170) * s + (k === 1 ? 9 * Math.sin(i * 5) : 0)) / 294,
            ((170 - y) * s) / 294,
            side *
              (k === 0 ? 0.17 : k === 1 ? 0.09 + 0.05 * Math.sin(i * 8) : 0),
          ),
      ),
    );
    function face(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
      const dir = a
        .clone()
        .add(b)
        .add(c)
        .normalize()
        .multiplyScalar(0.6 + Math.abs(Math.sin(pos.length)) * 1.1);
      for (const v of [a, b, c]) {
        pos.push(...v.toArray());
        axis.push(...dir.toArray());
        uv.push(0.5 + (v.x * 294) / 340, 0.5 + (v.y * 294) / 340);
      }
    }
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      face(rings[0][i], rings[1][i], rings[1][j]);
      face(rings[1][i], rings[2][i], rings[2][j]);
      face(rings[1][j], rings[1][i], rings[2][j]);
    }
  }
  const g = new T.BufferGeometry();
  for (const [key, attr] of Object.entries({ position: pos, uv, axis }))
    g.setAttribute(
      key,
      new T.Float32BufferAttribute(attr, key === "uv" ? 2 : 3),
    );
  g.computeVertexNormals();
  return g;
}
const vertex = `attribute vec3 axis;uniform float explode;varying vec2 v;varying vec3 n;
void main(){v=uv;n=normalMatrix*normal;vec3 p=position+axis*explode;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const fragment = `uniform sampler2D art;uniform float time,energy,alpha;uniform vec3 tint; varying vec2 v;varying vec3 n;
void main(){vec2 q=v-.5;float light=.5+.5*sin(time*1.3+dot(n,vec3(7.,12.,5.))+v.y*4.);vec3 base=texture2D(art,v+q*.009*light).rgb;
float rim=pow(1.-abs(normalize(n).z),4.);vec3 col=base*(.91+light*.19)+tint*(.13*rim+energy*.012/(.014+dot(q,q))+pow(light,16.)*.09);gl_FragColor=vec4(col,alpha);}`;
function Quality() {
  const setDpr = useThree((s) => s.setDpr),
    perf = useRef({ samples: 0, total: 0 });
  useFrame(({ viewport }, delta) => {
    if (document.hidden || useUI.getState().lite || delta > 0.2) return;
    const q = perf.current;
    q.samples++;
    q.total += delta;
    if (q.samples === 90) {
      if (q.total > 3.6 && viewport.dpr > 0.8)
        setDpr(Math.max(0.8, viewport.dpr * 0.8));
      q.samples = q.total = 0;
    }
  });
  return null;
}
function Universe() {
  const texture = useTexture("/core.webp"),
    advance = useThree((s) => s.advance),
    lite = useUI((s) => s.lite);
  const peaks = useRef<T.Group>(null!),
    surface = useRef<T.ShaderMaterial>(null!),
    core = useRef<T.Group>(null!),
    rings = useRef<T.Group>(null!),
    shards = useRef<T.Group>(null!),
    wire = useRef<T.ShaderMaterial>(null!),
    dust = useRef<T.Points>(null!),
    lamp = useRef<T.PointLight>(null!);
  const geo = useMemo(crystal, []),
    uniforms = useMemo(
      () => ({
        art: { value: texture },
        time: { value: 0 },
        energy: { value: 0 },
        explode: { value: 0 },
        alpha: { value: 1 },
        tint: { value: new T.Color() },
      }),
      [texture],
    );
  const cloud = useMemo(
    () =>
      Float32Array.from(
        { length: (low ? 320 : high ? 1500 : 850) * 3 },
        (_, i) => Math.sin(i * 142.52 + Math.cos(i * 90)) * [7, 4, 3][i % 3],
      ),
    [],
  );
  const particle = useMemo(
    () => ({
      morph: { value: 0 },
      time: { value: 0 },
      color: { value: new T.Color() },
      fog: { value: 0 },
    }),
    [],
  );
  useEffect(() => {
    frame.advance = advance;
    useUI.setState({ webgl: true });
    return () => {
      frame.advance = null;
      useUI.setState({ webgl: false });
    };
  }, [advance]);
  const pointer = useMemo(() => new T.Vector2(), []),
    look = useMemo(() => new T.Vector3(), []);
  useFrame(({ camera, size, clock }) => {
    const cam = camera as T.PerspectiveCamera,
      p = frame.p,
      t = lite ? 0 : clock.elapsedTime,
      mobile = size.width < size.height * 0.94,
      menu = frame.menu;
    const work = band(0.368, 0.641, p),
      orbit = band(0.251, 0.351, p),
      diagram = band(0.656, 0.73, p, 0.012),
      lab = band(0.76, 0.826, p, 0.015),
      final = step(0.917, 0.99, p),
      dive = band(0.102, 0.134, p, 0.06);
    pointer.x += ((lite ? 0 : frame.x) - pointer.x) * 0.07;
    pointer.y += ((lite ? 0 : frame.y) - pointer.y) * 0.07;
    path.getPoint(lite ? 0 : p, cam.position);
    cam.position.x += pointer.x * 0.17;
    cam.position.y -= pointer.y * 0.12;
    cam.position.z += menu;
    cam.fov = 40 + 8 * dive + 5 * work + 3 * Math.sin(p * 19);
    cam.updateProjectionMatrix();
    cam.lookAt(look.set(0, 0, 0));
    cam.rotateZ(lite ? 0 : 0.045 * Math.sin(p * 24));
    cam.updateMatrixWorld();
    const h = 2 * Math.tan((cam.fov * Math.PI) / 360) * 6,
      w = h * cam.aspect;
    const x = mobile
      ? 0
      : 0.197 +
        0.04 * Math.sin(12 * p) -
        0.197 * dive -
        0.046 * final -
        0.04 * diagram +
        0.09 * band(0.85, 0.915, p, 0.018);
    const y = mobile
      ? 0.178 + 0.05 * orbit
      : 0.064 - 0.08 * orbit - 0.06 * diagram;
    const obj = core.current;
    obj.position.set(w * x, h * y, 0);
    obj.position.applyQuaternion(cam.quaternion);
    obj.position.y += Math.sin(t * 0.85) * 0.033;
    const horizon = band(0.16, 0.215, p, 0.033);
    peaks.current.visible = horizon > 0.01;
    peaks.current.position.z = -8 + step(0.13, 0.245, p) * 7;
    peaks.current.scale.y = horizon;
    peaks.current.children.forEach((c, i) => {
      c.position.x =
        (i % 2 ? 1 : -1) * (2.8 + 2.6 * Math.sin(i * 33) ** 2) +
        Math.sin(p * 46);
      c.position.z = 3 * Math.sin(i * 5);
      c.position.y = -2.5 / Math.max(horizon, 0.01) + Math.cos(i * 14) * 0.6;
    });
    const scale =
      (mobile ? Math.min(h * 0.337, w * 0.67) : Math.min(h * 0.565, w * 0.41)) *
      (1 -
        0.52 * orbit -
        0.81 * work -
        0.52 * lab -
        0.84 * band(0.858, 0.905, p) -
        0.16 * final +
        0.08 * Math.sin(24 * p));
    obj.scale.setScalar(scale);
    obj.rotation.set(
      0.07 * Math.sin(t * 0.4) + pointer.y * 0.19,
      Math.sin(t * 0.46) * 0.12 +
        pointer.x * 0.33 +
        Math.PI *
          2 *
          (step(0, 0.185, p) +
            step(0.19, 0.36, p) +
            2 * step(0.36, 0.65, p) +
            step(0.65, 0.75, p) +
            step(0.75, 0.99, p)) +
        menu * 1.4 +
        frame.preview,
      0.04 * Math.cos(t * 0.5) + 0.5 * lab,
    );
    const u = surface.current.uniforms;
    u.time.value = t;
    u.energy.value =
      0.08 +
      0.09 * Math.sin(t * 2) +
      1.4 * dive +
      0.6 * orbit +
      final * (0.6 + 0.28 * Math.sin(t * 2));
    u.tint.value.set(frame.accent);
    u.explode.value =
      0.36 * dive +
      0.26 * band(0.19, 0.228, p) +
      diagram * (0.75 - 0.71 * step(0.65, 0.733, p)) +
      lab * 0.53 +
      0.56 * band(0.922, 0.935, p, 0.04);
    u.alpha.value = 1 - 0.8 * diagram - 0.86 * work - 0.46 * dive;
    wire.current.uniforms.explode.value = u.explode.value;
    wire.current.uniforms.alpha.value = diagram * 0.88 + orbit * 0.19;
    rings.current.position.copy(obj.position);
    rings.current.scale.setScalar(
      0.001 + scale * (orbit * (1 + step(0.336, 0.365, p) * 4) + final * 0.61),
    );
    rings.current.rotation.y = p * 14;
    rings.current.visible = orbit + final > 0.01;
    rings.current.children.forEach((c, i) => {
      (c as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>).material.opacity =
        i === Math.floor((p - 0.24) / 0.03) ? 0.85 : 0.23;
    });
    shards.current.position.copy(obj.position);
    shards.current.scale.setScalar(scale);
    lamp.current.intensity = 5 + orbit * 6 + lab * 15 + 10 * dive;
    lamp.current.position.copy(obj.position);
    lamp.current.position.z += 1;
    shards.current.children.forEach((c, i) => {
      const a = 2.4 * i + p * 28 + t * 0.032,
        r = 0.33 + 0.29 * (0.5 + 0.5 * Math.sin(i * 85)) + lab * 0.46;
      c.position.set(
        Math.cos(a) * r,
        Math.sin(a) * r * 0.83,
        Math.cos(i * 16) * 0.3,
      );
      c.rotation.set(i + t * 0.17, i + p * 32 + t * 0.09, a);
      c.scale.setScalar(
        (0.009 + 0.046 * Math.pow(0.5 + 0.5 * Math.cos(i * 75), 4)) *
          (1 + lab * 3 + diagram * 2),
      );
    });
    const particle = (dust.current.material as T.ShaderMaterial).uniforms;
    particle.time.value = t + p * 68;
    particle.morph.value = final;
    particle.color.value.copy(u.tint.value);
    particle.fog.value = 0.06 + work * 0.11;
    dust.current.rotation.z = p * 3;
  });
  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight ref={lamp} color="#cdf3ff" />
      <directionalLight position={[-2, 3, 2]} intensity={3} />
      <group ref={peaks}>
        {Array.from({ length: 18 }, (_, i) => (
          <mesh
            key={i}
            geometry={geo}
            rotation={[0.15, i * 4, 0.12 * Math.cos(i * 12)]}
            scale={[1, 2 + (i % 4), 0.6]}
          >
            <meshStandardMaterial
              flatShading
              color="#132939"
              transparent
              opacity={0.64}
              side={T.DoubleSide}
            />
          </mesh>
        ))}
      </group>
      <group ref={core}>
        <mesh geometry={geo}>
          <shaderMaterial
            ref={surface}
            transparent
            side={T.DoubleSide}
            uniforms={uniforms}
            vertexShader={vertex}
            fragmentShader={fragment}
          />
        </mesh>
        <mesh geometry={geo}>
          <shaderMaterial
            ref={wire}
            transparent
            wireframe
            depthWrite={false}
            uniforms={{ explode: { value: 0 }, alpha: { value: 0 } }}
            vertexShader={vertex}
            fragmentShader="uniform float alpha;void main(){gl_FragColor=vec4(.6,.88,1.,alpha);}"
          />
        </mesh>
      </group>
      <group ref={shards}>
        {Array.from({ length: low ? 26 : 57 }, (_, i) => (
          <mesh key={i} geometry={geo}>
            <meshStandardMaterial
              flatShading
              color={i % 3 ? "#7194b2" : "#c3e8ff"}
              metalness={0.66}
              roughness={0.22}
              side={T.DoubleSide}
            />
          </mesh>
        ))}
      </group>
      <group ref={rings}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[i * 0.52, 0.4, i]}>
            <torusGeometry args={[0.86 + i * 0.16, 0.003, 4, 100]} />
            <meshBasicMaterial transparent color="#aeedff" />
          </mesh>
        ))}
      </group>
      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[cloud, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={particle}
          vertexShader={`uniform float time,morph,fog;varying float a;void main(){vec3 p=position;p.y+=.15*sin(time*.49+p.x*4.);float b=p.x*6.+time*.04;p=mix(p,vec3(cos(b),sin(b),.0)*(1.6+.06*p.z),morph);vec4 q=modelViewMatrix*vec4(p,1.);a=exp(-abs(q.z)*fog)*(.5+.4*sin(time+p.x*9.));gl_Position=projectionMatrix*q;gl_PointSize=clamp(8./max(.1,-q.z),1.,4.);}`}
          fragmentShader={`varying float a;uniform vec3 color;void main(){gl_FragColor=vec4(color,a*(1.-smoothstep(.18,.5,length(gl_PointCoord-.5))));}`}
        />
      </points>
      {high && !lite && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.24} luminanceThreshold={0.86} mipmapBlur />
        </EffectComposer>
      )}
    </>
  );
}
class Fallback extends Component<{ children: ReactNode }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
const supported = !!document.createElement("canvas").getContext("webgl2");
export default function Scene() {
  const live = useUI((s) => s.webgl);
  return (
    <div className="scene" aria-hidden>
      <div id="world" />
      <div className="haze" />
      {!live && <img className="still" src="/core.webp" alt="" />}
      {supported && (
        <Fallback>
          <Canvas
            frameloop="never"
            flat
            dpr={[0.8, low ? 1 : high ? 1.65 : 1.25]}
            gl={{ alpha: true, antialias: !low }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", () =>
                useUI.setState({ webgl: false }),
              );
              gl.domElement.addEventListener("webglcontextrestored", () =>
                useUI.setState({ webgl: true }),
              );
            }}
          >
            <Suspense fallback={null}>
              <Quality />
              <Universe />
            </Suspense>
          </Canvas>
        </Fallback>
      )}
    </div>
  );
}
