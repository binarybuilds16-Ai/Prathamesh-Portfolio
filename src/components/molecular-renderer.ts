import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from "three";

export function createMolecularRenderer(
  element: HTMLElement,
  requestDraw: () => void,
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: false,
  });

  canvas.setAttribute("aria-hidden", "true");
  element.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.z = 7.4;
  const group = new Group();
  scene.add(group);

  const carbon = new MeshPhongMaterial({
    color: new Color("#4a60f1"),
    shininess: 80,
    flatShading: true,
  });
  const silver = new MeshPhongMaterial({
    color: new Color("#c4d1ff"),
    shininess: 65,
  });
  const copper = new MeshPhongMaterial({
    color: new Color("#cf956d"),
    shininess: 44,
  });
  const crystal = new IcosahedronGeometry(0.92, 0);
  const ring = new TorusGeometry(1.56, 0.046, 10, 72);
  const point = new SphereGeometry(0.095, 12, 10);
  const core = new Mesh(crystal, carbon);
  const orbit = new Mesh(ring, silver);
  const outerOrbit = new Mesh(ring, copper);
  orbit.rotation.set(0.85, -0.5, 0.4);
  outerOrbit.rotation.set(-0.74, 0.65, 0.2);
  outerOrbit.scale.setScalar(1.14);
  group.add(core, orbit, outerOrbit);

  for (const [x, y, z] of [
    [1.25, 0.78, 0.48],
    [-1.43, 0.45, 0.7],
    [0.45, -1.39, 0.6],
  ]) {
    const node = new Mesh(point, silver);
    node.position.set(x, y, z);
    group.add(node);
  }

  const key = new DirectionalLight(0xffffff, 2.0);
  key.position.set(2, 4, 4);
  const rim = new DirectionalLight(0xa0b0ff, 1.6);
  rim.position.set(-2, 1, -2);
  scene.add(key, rim, new AmbientLight(0xffffff, 0.75));

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = element;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.25, 560 / Math.max(width, height)),
    );
    renderer.setSize(width, height, false);
    requestDraw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  const drag = { id: -1, x: 0, y: 0, rx: 0, ry: 0, tx: 0, ty: 0 };
  const pointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag.id = event.pointerId;
    drag.x = event.clientX;
    drag.y = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };
  const pointerMove = (event: PointerEvent) => {
    if (event.pointerId === drag.id) {
      drag.ry += (event.clientX - drag.x) * 0.009;
      drag.rx = Math.max(
        -1.2,
        Math.min(1.2, drag.rx + (event.clientY - drag.y) * 0.009),
      );
      drag.x = event.clientX;
      drag.y = event.clientY;
    } else if (event.pointerType === "mouse") {
      drag.ty = (event.offsetX / canvas.clientWidth - 0.5) * 0.35;
      drag.tx = (event.offsetY / canvas.clientHeight - 0.5) * 0.25;
    }
    requestDraw();
  };
  const release = () => {
    drag.id = -1;
  };
  const resetTilt = () => {
    drag.tx = 0;
    drag.ty = 0;
    requestDraw();
  };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("lostpointercapture", release);
  canvas.addEventListener("pointerleave", resetTilt);

  return {
    rotate() {
      drag.ry += Math.PI / 6;
      requestDraw();
    },
    draw() {
      if (context.isContextLost()) return;
      group.rotation.set(0.15 + drag.rx + drag.tx, drag.ry + drag.ty, 0);
      renderer.render(scene, camera);
      if (!element.hasAttribute("data-rendered"))
        element.setAttribute("data-rendered", "");
    },
    dispose() {
      observer.disconnect();
      for (const resource of [crystal, ring, point, carbon, silver, copper])
        resource.dispose();
      renderer.dispose();
      canvas.remove();
      element.removeAttribute("data-rendered");
    },
  };
}
