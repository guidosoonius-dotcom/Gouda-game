import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Figure } from "@/components/canal/Figure";
import { Wearer } from "@/components/rooftop/moves/wear";
import { TAKES } from "./takes";

/** The motion lab: plays a take (`takes.ts`) step by step and draws the moments asked for side by side (`sheet.cjs`). */
const canvas = document.getElementById("c") as HTMLCanvasElement;
const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
gl.shadowMap.enabled = true;
gl.toneMapping = THREE.ACESFilmicToneMapping;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

(async () => {
  const k = await loader.loadAsync("/models/koerier.glb");
  function shoot(name: string, times: number[], view: string, cols: number, w: number, h: number) {
    const take = TAKES[name]();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#5f6f86");
    scene.add(new THREE.HemisphereLight("#cfdcf0", "#57493f", 1.6));
    const sun = new THREE.DirectionalLight("#fff2dd", 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun, sun.target);
    for (const o of take.scenery()) scene.add(o);
    const fig = new Figure(k.scene, k.animations);
    const wearer = new Wearer(fig.bone);
    const group = new THREE.Group().add(fig.root);
    scene.add(group);
    const rows = Math.ceil(times.length / cols);
    gl.setPixelRatio(1);
    gl.setSize(w * cols, h * rows);
    gl.setScissorTest(true);
    const cam = new THREE.PerspectiveCamera(32, w / h, 0.1, 60);
    const log: unknown[] = [];
    let t = 0;
    const dt = 1 / 60;
    times.forEach((at, i) => {
      while (t < at - 1e-6) (take.step(dt), (t += dt));
      const me = take.now();
      group.position.set(me.x, me.y, me.z);
      group.rotation.y = me.yaw;
      wearer.wear(me.pose);
      log.push({ t: +t.toFixed(2), x: +me.x.toFixed(2), y: +me.y.toFixed(2), z: +me.z.toFixed(2), note: me.note });
      const look = new THREE.Vector3(me.x, me.y + 0.75, me.z);
      const views: Record<string, [number, number, number]> = { side: [0, 0.6, 6], far: [0.3, 1.6, 9], three: [3.4, 1.8, 4.6], back: [-5, 2.4, 1.6], front: [6, 1, 0.01], top: [-1, 6, 2] };
      cam.position.copy(look).add(new THREE.Vector3(...views[view]));
      cam.lookAt(look);
      sun.position.copy(look).add(new THREE.Vector3(2, 6, 4));
      sun.target.position.copy(look);
      const [x, y] = [(i % cols) * w, (rows - 1 - Math.floor(i / cols)) * h];
      gl.setViewport(x, y, w, h);
      gl.setScissor(x, y, w, h);
      gl.render(scene, cam);
    });
    return log;
  }
  Object.assign(window, { shoot, ready: true });
})();
