import * as THREE from 'three';

const SHIELD_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SHIELD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uHitFlash;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorRim;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  // Clean hexagonal energy grid pattern across the bubble surface
  float hexPattern(vec2 p) {
    p = vec2(p.x * 1.1547, p.y + p.x * 0.57735);
    vec2 pi = floor(p);
    vec2 pf = fract(p);
    float v = mod(pi.x + pi.y, 3.0);
    float ca = step(1.0, v);
    float cb = step(2.0, v);
    vec2 ma = step(pf.xy, pf.yx);
    float e = dot(ma, 1.0 - pf.yx + ca * (pf.x + pf.y - 1.0) + cb * (pf.yx - 2.0 * pf.xy));
    return smoothstep(0.0, 0.14, e);
  }

  void main() {
    // Fresnel: transparent center so the runner stays crisp, radiant glowing cyan rim
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.05);

    // Spherical UV projection for rotating hex energy cells
    vec3 dir = normalize(vLocalPos);
    float u = atan(dir.z, dir.x) * 3.183 + uTime * 0.16;
    float v = asin(clamp(dir.y, -1.0, 1.0)) * 3.183;
    float hexLine = 1.0 - hexPattern(vec2(u, v) * 2.15);

    // Subtle rising energy wave
    float wave = 0.5 + 0.5 * sin(uTime * 3.4 - dir.y * 5.2);
    float pulse = 0.86 + 0.14 * wave;

    // Slight faceted highlight on hex cells near the rim
    float rimMask = 0.34 + 0.66 * fresnel;
    float hexGlow = hexLine * (0.28 + 0.72 * fresnel) * (0.85 + 0.25 * wave);

    vec3 color = mix(uColorPrimary, uColorRim, clamp(fresnel * 0.9 + hexLine * 0.58, 0.0, 1.0));
    color += uColorRim * fresnel * 0.45 * pulse;
    color = mix(color, vec3(1.0), clamp(uHitFlash, 0.0, 1.0));

    float innerFill = 0.075 * (1.0 - ndotv * 0.4);
    float alpha = (innerFill + fresnel * 0.86 + hexGlow * 0.48) * pulse * rimMask;
    alpha = clamp(alpha + uHitFlash * 0.5, 0.0, 0.94) * uOpacity;

    gl_FragColor = vec4(color, alpha);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uHitFlash;
  uniform vec3 uColorRim;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(normalize(-vNormal), normalize(vViewDir)), 0.0, 1.0);
    float rim = pow(clamp(1.0 - ndotv, 0.0, 1.0), 3.0);
    vec3 color = mix(uColorRim, vec3(1.0), clamp(uHitFlash, 0.0, 1.0));
    float alpha = rim * 0.52 * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

function createBadgeGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(125, 211, 252, 0.9)');
  g.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
  g.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShieldShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.34 * scale);
  s.lineTo(0.28 * scale, 0.22 * scale);
  s.lineTo(0.24 * scale, -0.1 * scale);
  s.lineTo(0, -0.34 * scale);
  s.lineTo(-0.24 * scale, -0.1 * scale);
  s.lineTo(-0.28 * scale, 0.22 * scale);
  s.closePath();
  return s;
}

export class ShieldBubbleController {
  public readonly root = new THREE.Group();

  private readonly bubbleMat: THREE.ShaderMaterial;
  private readonly haloMat: THREE.ShaderMaterial;
  private readonly bubbleMesh: THREE.Mesh;
  private readonly haloMesh: THREE.Mesh;
  private readonly badgeGroup = new THREE.Group();
  private readonly badgeMatOuter: THREE.MeshBasicMaterial;
  private readonly badgeMatInner: THREE.MeshBasicMaterial;
  private readonly badgeMatCore: THREE.MeshBasicMaterial;
  private readonly badgeGlowMat: THREE.MeshBasicMaterial;

  private active = false;
  private breaking = false;
  private opacity = 0;
  private hitFlash = 0;
  private breakProgress = 0;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor() {
    this.root.position.set(0, 1.28, 0);
    this.root.visible = false;

    const bubbleGeo = new THREE.SphereGeometry(1.36, 36, 28);
    this.bubbleMat = new THREE.ShaderMaterial({
      vertexShader: SHIELD_VERTEX,
      fragmentShader: SHIELD_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uHitFlash: { value: 0 },
        uColorPrimary: { value: new THREE.Color(0x0284c7) },
        uColorRim: { value: new THREE.Color(0x67e8f9) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });
    this.bubbleMesh = new THREE.Mesh(bubbleGeo, this.bubbleMat);
    this.bubbleMesh.scale.set(1.02, 1.06, 1.02);
    this.bubbleMesh.renderOrder = 12;
    this.root.add(this.bubbleMesh);

    // Outer radiant cyan rim halo (double-edge glowing bubble silhouette)
    const haloGeo = new THREE.SphereGeometry(1.44, 28, 22);
    this.haloMat = new THREE.ShaderMaterial({
      vertexShader: SHIELD_VERTEX,
      fragmentShader: HALO_FRAGMENT,
      uniforms: {
        uOpacity: { value: 0 },
        uHitFlash: { value: 0 },
        uColorRim: { value: new THREE.Color(0x38bdf8) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    this.haloMesh = new THREE.Mesh(haloGeo, this.haloMat);
    this.haloMesh.scale.set(1.02, 1.06, 1.02);
    this.haloMesh.renderOrder = 11;
    this.root.add(this.haloMesh);

    // Glowing bottom-right mini shield crest emblem (facing the chase camera at +Z)
    const badgeGlowTex = createBadgeGlowTexture();
    const badgeGlowGeo = new THREE.PlaneGeometry(0.95, 0.95);
    this.badgeGlowMat = new THREE.MeshBasicMaterial({
      map: badgeGlowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const badgeGlow = new THREE.Mesh(badgeGlowGeo, this.badgeGlowMat);
    badgeGlow.position.set(0, 0, -0.02);
    badgeGlow.renderOrder = 13;
    this.badgeGroup.add(badgeGlow);

    const outerGeo = new THREE.ExtrudeGeometry(makeShieldShape(1.0), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.018,
      bevelSegments: 1,
    });
    outerGeo.translate(0, 0, -0.025);
    this.badgeMatOuter = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
    });
    const outerMesh = new THREE.Mesh(outerGeo, this.badgeMatOuter);
    outerMesh.renderOrder = 14;
    this.badgeGroup.add(outerMesh);

    const innerGeo = new THREE.ExtrudeGeometry(makeShieldShape(0.8), {
      depth: 0.06,
      bevelEnabled: false,
    });
    innerGeo.translate(0, 0, -0.03);
    this.badgeMatInner = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0,
    });
    const innerMesh = new THREE.Mesh(innerGeo, this.badgeMatInner);
    innerMesh.renderOrder = 15;
    this.badgeGroup.add(innerMesh);

    const coreGeo = new THREE.ExtrudeGeometry(makeShieldShape(0.5), {
      depth: 0.072,
      bevelEnabled: false,
    });
    coreGeo.translate(0, 0, -0.036);
    this.badgeMatCore = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0,
    });
    const coreMesh = new THREE.Mesh(coreGeo, this.badgeMatCore);
    coreMesh.renderOrder = 16;
    this.badgeGroup.add(coreMesh);

    // Bottom-right on screen from behind-player chase camera (+X right, +Z towards camera)
    this.badgeGroup.position.set(0.86, -0.58, 0.94);
    this.badgeGroup.rotation.set(-0.18, 0.24, 0);
    this.root.add(this.badgeGroup);

    this.disposables.push(
      bubbleGeo,
      this.bubbleMat,
      haloGeo,
      this.haloMat,
      badgeGlowTex,
      badgeGlowGeo,
      this.badgeGlowMat,
      outerGeo,
      this.badgeMatOuter,
      innerGeo,
      this.badgeMatInner,
      coreGeo,
      this.badgeMatCore,
    );
  }

  public setActive(isActive: boolean, instant = false): void {
    if (isActive) {
      this.active = true;
      this.breaking = false;
      this.breakProgress = 0;
      if (instant) {
        this.opacity = 1;
        this.hitFlash = 0;
      }
      this.root.visible = true;
    } else {
      this.active = false;
      if (instant) {
        this.breaking = false;
        this.opacity = 0;
        this.hitFlash = 0;
        this.root.visible = false;
      }
    }
  }

  public triggerBreak(): void {
    this.active = false;
    this.breaking = true;
    this.breakProgress = 0;
    this.hitFlash = 1;
    this.opacity = Math.max(this.opacity, 0.95);
    this.root.visible = true;
  }

  public update(dt: number, elapsedTime: number, suppressed: boolean): void {
    if (suppressed) {
      this.root.visible = false;
      return;
    }

    if (this.breaking) {
      this.breakProgress += dt * 3.6;
      const t = Math.min(1, this.breakProgress);
      const scale = 1 + t * 0.42;
      this.root.scale.setScalar(scale);
      this.opacity = 1 - t;
      this.hitFlash = Math.max(0, 1 - t * 1.4);
      if (t >= 1) {
        this.breaking = false;
        this.opacity = 0;
        this.hitFlash = 0;
        this.root.scale.setScalar(1);
        this.root.visible = false;
      }
    } else if (this.active) {
      this.opacity = Math.min(1, this.opacity + dt * 7.5);
      this.hitFlash = Math.max(0, this.hitFlash - dt * 4.5);
      const pulse = 1 + Math.sin(elapsedTime * 4.2) * 0.025;
      this.root.scale.setScalar(pulse);
      this.root.visible = true;
    } else {
      this.opacity = Math.max(0, this.opacity - dt * 8.0);
      this.root.scale.setScalar(1);
      if (this.opacity <= 0.005) {
        this.root.visible = false;
        return;
      }
    }

    this.bubbleMat.uniforms.uTime.value = elapsedTime;
    this.bubbleMat.uniforms.uOpacity.value = this.opacity;
    this.bubbleMat.uniforms.uHitFlash.value = this.hitFlash;

    this.haloMat.uniforms.uOpacity.value = this.opacity;
    this.haloMat.uniforms.uHitFlash.value = this.hitFlash;

    // Gentle floating motion on the glowing bottom-right shield badge
    this.badgeGroup.position.y = -0.58 + Math.sin(elapsedTime * 3.2) * 0.045;
    this.badgeMatOuter.opacity = Math.min(1, this.opacity * 0.96);
    this.badgeMatInner.opacity = Math.min(1, this.opacity * 0.96);
    this.badgeMatCore.opacity = Math.min(1, this.opacity * 0.92);
    this.badgeGlowMat.opacity = Math.min(0.85, this.opacity * 0.72);
  }

  public dispose(): void {
    for (const item of this.disposables) {
      item.dispose();
    }
  }
}
