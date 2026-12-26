import * as THREE from 'three'
import { CLOUD_LAYER, NO_INK_LAYER, PALETTE } from '@/immersive/toolkit'

const COMPOSITE_FRAGMENT = `
  varying vec2 vUv;
  uniform sampler2D uColor;
  uniform sampler2D uNormal;
  uniform sampler2D uDepth;
  uniform vec2 uTexel;
  uniform vec3 uInk;
  uniform float uNear;
  uniform float uFar;

  float viewDepth(vec2 uv) {
    float depth = texture2D(uDepth, uv).x;
    return (uNear * uFar) / (uFar - depth * (uFar - uNear));
  }

  void main() {
    // Goyangan kecil membuat garis terasa ditarik tangan, tidak digambar mesin.
    vec2 wobble = vec2(sin(vUv.y * 210.0) + sin(vUv.x * 83.0), cos(vUv.x * 190.0) + sin(vUv.y * 71.0)) * uTexel * 0.45;
    vec2 uv = vUv + wobble;
    vec2 across = vec2(uTexel.x, 0.0);
    vec2 down = vec2(0.0, uTexel.y);

    float center = viewDepth(uv);
    // Turunan kedua bernilai nol di bidang datar, jadi tanah yang miring tidak ikut bergaris.
    float bend = abs(viewDepth(uv + across) + viewDepth(uv - across) - 2.0 * center)
      + abs(viewDepth(uv + down) + viewDepth(uv - down) - 2.0 * center);
    float depthEdge = smoothstep(0.035, 0.07, bend / center);

    vec3 normalAcross = texture2D(uNormal, uv + across).xyz - texture2D(uNormal, uv - across).xyz;
    vec3 normalDown = texture2D(uNormal, uv + down).xyz - texture2D(uNormal, uv - down).xyz;
    float normalEdge = smoothstep(0.3, 0.6, length(normalAcross) + length(normalDown));

    float fade = 1.0 - smoothstep(28.0, 90.0, center) * 0.45;
    float edge = max(depthEdge, normalEdge * 0.85) * fade;
    gl_FragColor = vec4(mix(texture2D(uColor, vUv).rgb, uInk, edge), 1.0);
    #include <colorspace_fragment>
  }
`

/** Merender adegan lalu menambahkan garis tinta dari perbedaan normal dan kedalaman. */
export function createInkRenderer(renderer: THREE.WebGLRenderer) {
  const colorTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  const normalTarget = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) })
  const normalMaterial = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide })
  const composite = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: colorTarget.texture },
      uNormal: { value: normalTarget.texture },
      uDepth: { value: normalTarget.depthTexture },
      uTexel: { value: new THREE.Vector2() },
      uInk: { value: new THREE.Color(PALETTE.tinta) },
      uNear: { value: 0.1 },
      uFar: { value: 100 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: COMPOSITE_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), composite)
  screen.frustumCulled = false
  const screenScene = new THREE.Scene()
  screenScene.add(screen)
  const screenCamera = new THREE.Camera()

  return {
    resize(width: number, height: number) {
      const ratio = renderer.getPixelRatio()
      colorTarget.setSize(width * ratio, height * ratio)
      normalTarget.setSize(width * ratio, height * ratio)
      const thickness = Math.max(1, ratio * 0.8)
      composite.uniforms.uTexel.value.set(thickness / (width * ratio), thickness / (height * ratio))
    },
    render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
      composite.uniforms.uNear.value = camera.near
      composite.uniforms.uFar.value = camera.far

      camera.layers.enable(NO_INK_LAYER)
      camera.layers.enable(CLOUD_LAYER)
      renderer.setRenderTarget(colorTarget)
      renderer.render(scene, camera)

      const { background } = scene
      camera.layers.set(0)
      scene.background = null
      scene.overrideMaterial = normalMaterial
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(normalTarget)
      renderer.render(scene, camera)
      scene.overrideMaterial = null
      camera.layers.set(CLOUD_LAYER)
      renderer.autoClear = false
      renderer.render(scene, camera)
      renderer.autoClear = true
      camera.layers.set(0)
      renderer.shadowMap.autoUpdate = true
      scene.background = background

      renderer.setRenderTarget(null)
      renderer.render(screenScene, screenCamera)
    },
    dispose() {
      colorTarget.dispose()
      normalTarget.depthTexture?.dispose()
      normalTarget.dispose()
      normalMaterial.dispose()
      composite.dispose()
      screen.geometry.dispose()
    },
  }
}
