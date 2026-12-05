import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const CAST_PALETTE = {
  hana: { skin: 0x8d5a3b, hair: 0x1e1410, outfit: 0xff6b1a },
  dawit: { skin: 0x7a4b2e, hair: 0x14100d, outfit: 0x4a6fa5 },
  elder: { skin: 0x9b6a4a, hair: 0xd1d5db, outfit: 0x7c2d12 },
  mother: { skin: 0xa0694a, hair: 0x241711, outfit: 0xd97706 },
  narrator: { skin: 0x8d5a3b, hair: 0x1e1410, outfit: 0xea580c },
};

function buildCharacterMesh(who, isSpeaking) {
  const pal = CAST_PALETTE[who] || CAST_PALETTE.hana;
  const group = new THREE.Group();

  // Shadow/selection ring on ground
  const ringGeo = new THREE.RingGeometry(0.42, 0.52, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: isSpeaking ? 0xff6b1a : 0xfdba74,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isSpeaking ? 0.95 : 0.35,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.72, 12);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a1509, roughness: 0.7 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.13, 0.36, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.13, 0.36, 0);
  rightLeg.castShadow = true;
  group.add(leftLeg, rightLeg);

  // Torso / Outfit
  const torsoGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.85, 16);
  const torsoMat = new THREE.MeshStandardMaterial({ color: pal.outfit, roughness: 0.5 });
  const torso = new THREE.Mesh(torsoGeo, torsoMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.68, 12);
  const skinMat = new THREE.MeshStandardMaterial({ color: pal.skin, roughness: 0.6 });
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.34, 1.12, 0);
  leftArm.rotation.z = 0.18;
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.set(0.34, 1.12, 0);
  rightArm.rotation.z = -0.18;
  rightArm.castShadow = true;
  group.add(leftArm, rightArm);

  // Head
  const headGeo = new THREE.SphereGeometry(0.26, 20, 20);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 1.8;
  head.castShadow = true;
  group.add(head);

  // Hair cap
  const hairGeo = new THREE.SphereGeometry(0.275, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58);
  const hairMat = new THREE.MeshStandardMaterial({ color: pal.hair, roughness: 0.8 });
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.y = 1.83;
  hair.rotation.x = -0.18;
  group.add(hair);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a120b });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.09, 1.82, 0.23);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.09, 1.82, 0.23);
  group.add(leftEye, rightEye);

  group.userData = { isSpeaking, baseY: 0 };
  return group;
}

function buildEnvironment(bg) {
  const env = new THREE.Group();

  // Ground disc
  const groundColor = bg === 'home' ? 0xfde6c4 : bg === 'garden' ? 0xd9f99d : 0xffedd5;
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 48),
    new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.85 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  env.add(ground);

  if (bg === 'garden' || bg === 'campus') {
    // 3D Trees
    const treePositions = [
      [-3.4, -2.6],
      [3.5, -2.4],
      [-2.8, 2.2],
      [3.2, 2.5],
    ];
    for (const [tx, tz] of treePositions) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 1.3, 10),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 })
      );
      trunk.position.set(tx, 0.65, tz);
      trunk.castShadow = true;
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85, 1),
        new THREE.MeshStandardMaterial({ color: bg === 'garden' ? 0x4d7c0f : 0xf97316, roughness: 0.7 })
      );
      canopy.position.set(tx, 1.85, tz);
      canopy.castShadow = true;
      env.add(trunk, canopy);
    }

    // 3D Bench
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.14, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })
    );
    bench.position.set(0, 0.48, -2.2);
    bench.castShadow = true;
    env.add(bench);
  } else {
    // Home / Cafe 3D Table + Glowing Lamp
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.5 })
    );
    tableTop.position.set(0, 0.85, 0.2);
    tableTop.castShadow = true;
    const tableLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.14, 0.85, 12),
      new THREE.MeshStandardMaterial({ color: 0x431407, roughness: 0.7 })
    );
    tableLeg.position.set(0, 0.42, 0.2);
    env.add(tableTop, tableLeg);

    if (bg === 'whisper') {
      // Phone + Cup + Form props on the 3D table
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.03, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xff6b1a, emissiveIntensity: 0.5 })
      );
      phone.position.set(-0.28, 0.92, 0.25);
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.06, 0.14, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      cup.position.set(0.28, 0.97, 0.15);
      const paper = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.015, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
      );
      paper.position.set(0, 0.91, 0.42);
      env.add(phone, cup, paper);
    }
  }

  return env;
}

export default function Stage3D({ cast = ['hana'], speaker = 'hana', bg = 'campus' }) {
  const mountRef = useRef(null);
  const castKey = (cast || ['hana']).join(',');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff1e3);
    scene.fog = new THREE.Fog(0xfff1e3, 7, 16);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    let yaw = 0;
    let pitch = 0.36;
    const radius = 5.4;

    const updateCamera = () => {
      camera.position.x = Math.sin(yaw) * Math.cos(pitch) * radius;
      camera.position.y = Math.sin(pitch) * radius + 0.9;
      camera.position.z = Math.cos(yaw) * Math.cos(pitch) * radius;
      camera.lookAt(0, 1.05, 0);
    };
    updateCamera();

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm sunset orange lighting
    const hemi = new THREE.HemisphereLight(0xfff7ed, 0xfdba74, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffffff, 1.35);
    sun.position.set(3.5, 6, 4);
    sun.castShadow = true;
    scene.add(sun);

    scene.add(buildEnvironment(bg));

    const actors = [];
    const list = castKey ? castKey.split(',') : ['hana'];
    const spacing = 1.45;
    list.forEach((who, idx) => {
      const mesh = buildCharacterMesh(who, who === speaker);
      const offsetX = (idx - (list.length - 1) / 2) * spacing;
      mesh.position.set(offsetX, 0, bg === 'whisper' ? -0.9 : 0);
      scene.add(mesh);
      actors.push(mesh);
    });

    // Pointer drag to orbit 3D camera
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      lastY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const cx = e.clientX ?? e.touches?.[0]?.clientX ?? lastX;
      const cy = e.clientY ?? e.touches?.[0]?.clientY ?? lastY;
      yaw -= (cx - lastX) * 0.008;
      pitch = Math.max(0.12, Math.min(0.85, pitch + (cy - lastY) * 0.005));
      lastX = cx;
      lastY = cy;
      updateCamera();
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!dragging) {
        yaw = Math.sin(t * 0.25) * 0.22;
        updateCamera();
      }
      actors.forEach((a, i) => {
        if (a.userData.isSpeaking) {
          a.position.y = Math.abs(Math.sin(t * 5.2)) * 0.08;
        } else {
          a.position.y = Math.sin(t * 1.8 + i) * 0.015;
        }
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [castKey, speaker, bg]);

  return (
    <div style={{ position: 'relative', width: '100%', height: 290, background: '#fff1e3', cursor: 'grab' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      <span
        className="shape-pill"
        style={{
          position: 'absolute',
          bottom: 10,
          right: 12,
          background: 'rgba(42, 21, 9, 0.72)',
          color: '#fff',
          padding: '4px 10px',
          fontSize: 11,
          fontWeight: 700,
          pointerEvents: 'none',
        }}
      >
        3D Interactive Stage • Drag to Rotate
      </span>
    </div>
  );
}
