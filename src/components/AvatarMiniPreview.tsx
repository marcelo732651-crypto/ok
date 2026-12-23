import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAvatar, type AvatarRig } from '../game/avatarBuilder';
import { applyAvatarAnimation } from '../game/animations';
import type { ActiveAnimationState, AvatarAppearance } from '../shared/types';

export type PreviewFocus = 'full' | 'head' | 'torso' | 'legs' | 'shoes' | 'wings' | 'duo';

interface AvatarMiniPreviewProps {
  appearance: AvatarAppearance;
  animationId?: string;
  animationKind?: 'idle' | 'danca' | 'simples' | 'dupla';
  focus?: PreviewFocus;
  showVipAura?: boolean;
  isVip?: boolean;
  isAdmin?: boolean;
  className?: string;
}

const PARTNER_APPEARANCE: AvatarAppearance = {
  gender: 'F',
  skinColor: '#d9a480',
  faceShape: 'oval',
  eyeShape: 'amendoado',
  eyeColor: '#3a271c',
  noseShape: 'fino',
  earStyle: 'argola_ouro',
  mouthStyle: 'batom',
  lipColor: '#b34c5c',
  browStyle: 'arqueada',
  beardStyle: 'nenhuma',
  hairId: 'hair_longo_free',
  hairColor: '#2c1e16',
  topId: 'regata_preta_free',
  topColor: '#1b1d28',
  tattooId: 'tattoo_nenhuma',
  bottomId: 'calca_jeans_free',
  bottomColor: '#233247',
  shoeId: 'tenis_basico_free',
  shoeColor: '#e8eaef',
  accessoryId: 'acc_nenhum',
  hatId: 'bone_nenhum',
  glassesId: 'oculos_nenhum',
  necklaceId: 'colar_nenhum',
  ringId: 'anel_nenhum',
  heightScale: 0.96,
};

function getCameraGoal(focus: PreviewFocus): { posY: number; dist: number; lookY: number } {
  switch (focus) {
    case 'head':
      return { posY: 1.62, dist: 1.35, lookY: 1.56 };
    case 'torso':
      return { posY: 1.24, dist: 1.95, lookY: 1.18 };
    case 'legs':
      return { posY: 0.65, dist: 2.15, lookY: 0.58 };
    case 'shoes':
      return { posY: 0.34, dist: 1.45, lookY: 0.14 };
    case 'duo':
      return { posY: 1.32, dist: 3.9, lookY: 0.95 };
    default:
      return { posY: 1.32, dist: 3.05, lookY: 0.95 };
  }
}

export const AvatarMiniPreview: React.FC<AvatarMiniPreviewProps> = ({
  appearance,
  animationId = 'idle',
  animationKind = 'idle',
  focus = 'full',
  showVipAura = false,
  isVip,
  isAdmin,
  className = 'w-full h-[270px]',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<AvatarRig | null>(null);
  const partnerRigRef = useRef<AvatarRig | null>(null);
  const auraRingRef = useRef<THREE.Mesh | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  const dragRef = useRef({ active: false, lastX: 0, yaw: 0 });
  const focusRef = useRef<PreviewFocus>(focus);
  const vipAuraRef = useRef<boolean>(showVipAura);
  const animRef = useRef<ActiveAnimationState>({
    id: animationId,
    kind: animationKind,
    startedAt: Date.now(),
    partnerRole: 'a',
  });

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    vipAuraRef.current = showVipAura;
  }, [showVipAura]);

  useEffect(() => {
    animRef.current = {
      id: animationId,
      kind: animationKind,
      startedAt: Date.now(),
      partnerRole: 'a',
    };
  }, [animationId, animationKind]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const w = mount.clientWidth || 260;
    const h = mount.clientHeight || 270;
    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.36;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight('#b0c4ee', '#36261d', 0.95));
    const key = new THREE.DirectionalLight('#fff3e0', 2.2);
    key.position.set(2.4, 3.8, 3.6);
    scene.add(key);

    const fill = new THREE.DirectionalLight('#9ab4ff', 0.65);
    fill.position.set(-2.6, 1.8, 2.2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight('#e5a93c', 1.15);
    rim.position.set(-2.5, 2.5, -2.6);
    scene.add(rim);

    const turntable = new THREE.Group();
    scene.add(turntable);
    groupRef.current = turntable;

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.08, 40),
      new THREE.MeshStandardMaterial({ color: '#171923', roughness: 0.25, metalness: 0.72 })
    );
    ped.position.y = -0.04;
    turntable.add(ped);

    const auraGeo = new THREE.RingGeometry(0.84, 0.96, 48);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: '#e5a93c',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.position.y = 0.008;
    turntable.add(auraRing);
    auraRingRef.current = auraRing;

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 24);
    const initGoal = getCameraGoal(focusRef.current);
    camera.position.set(0, initGoal.posY, initGoal.dist);
    camera.lookAt(0, initGoal.lookY, 0);

    const curCam = { posY: initGoal.posY, dist: initGoal.dist, lookY: initGoal.lookY };

    const ro = new ResizeObserver(() => {
      const nw = mount.clientWidth || 260;
      const nh = mount.clientHeight || 270;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(mount);

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      dragRef.current.yaw += dx * 0.014;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragRef.current.active = false;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const goal = getCameraGoal(focusRef.current);
      curCam.posY += (goal.posY - curCam.posY) * 0.14;
      curCam.dist += (goal.dist - curCam.dist) * 0.14;
      curCam.lookY += (goal.lookY - curCam.lookY) * 0.14;

      camera.position.set(0, curCam.posY, curCam.dist);
      camera.lookAt(0, curCam.lookY, 0);

      const isDuo = animRef.current.kind === 'dupla';
      if (!dragRef.current.active) {
        if (focusRef.current === 'shoes') {
          dragRef.current.yaw = Math.sin(elapsed * 0.6) * 0.75 + 0.35;
        } else if (focusRef.current === 'wings') {
          dragRef.current.yaw = Math.PI + Math.sin(elapsed * 0.5) * 0.48;
        } else if (isDuo) {
          dragRef.current.yaw = Math.sin(elapsed * 0.35) * 0.32;
        } else {
          dragRef.current.yaw += 0.008;
        }
      }
      turntable.rotation.y = dragRef.current.yaw;

      const ring = auraRingRef.current;
      if (ring) {
        const mat = ring.material as THREE.MeshBasicMaterial;
        const targetOp = vipAuraRef.current ? 0.55 + Math.sin(elapsed * 3.5) * 0.2 : 0.12;
        mat.opacity += (targetOp - mat.opacity) * 0.12;
      }

      if (rigRef.current) {
        if (isDuo) {
          rigRef.current.root.position.set(-0.46, 0, 0);
          rigRef.current.root.rotation.y = Math.PI * 0.42;
          applyAvatarAnimation(
            rigRef.current,
            { ...animRef.current, partnerRole: 'a' },
            elapsed,
            false
          );
        } else {
          rigRef.current.root.position.set(0, 0, 0);
          rigRef.current.root.rotation.y = 0;
          applyAvatarAnimation(rigRef.current, animRef.current, elapsed, false);
        }
      }

      if (partnerRigRef.current) {
        partnerRigRef.current.root.visible = isDuo;
        if (isDuo) {
          partnerRigRef.current.root.position.set(0.46, 0, 0);
          partnerRigRef.current.root.rotation.y = -Math.PI * 0.42;
          applyAvatarAnimation(
            partnerRigRef.current,
            { ...animRef.current, partnerRole: 'b' },
            elapsed,
            false
          );
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 90);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      rigRef.current?.dispose();
      partnerRigRef.current?.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      ped.geometry.dispose();
      (ped.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    if (rigRef.current) {
      group.remove(rigRef.current.root);
      rigRef.current.dispose();
    }
    const rig = buildAvatar(appearance, { isVip: isVip || showVipAura, isAdmin });
    group.add(rig.root);
    rigRef.current = rig;
  }, [appearance, isVip, isAdmin, showVipAura]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    if (animationKind === 'dupla' && !partnerRigRef.current) {
      const partner = buildAvatar(PARTNER_APPEARANCE, { isVip: true });
      partner.root.visible = false;
      group.add(partner.root);
      partnerRigRef.current = partner;
    }
  }, [animationKind]);

  return (
    <div
      ref={mountRef}
      title="Arraste para girar o avatar em 360°"
      className={`${className} rounded-xl bg-gradient-to-b from-[#1a1f31] to-[#0b0d14] border border-white/10 overflow-hidden cursor-grab active:cursor-grabbing select-none`}
    />
  );
};
