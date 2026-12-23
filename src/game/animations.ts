import { CATALOG_BY_ID } from '../shared/catalog';
import type { ActiveAnimationState } from '../shared/types';
import type { AvatarRig } from './avatarBuilder';

function resetPose(rig: AvatarRig) {
  rig.pelvis.position.set(0, 0.91, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.spine.rotation.set(0, 0, 0);
  rig.chest.rotation.set(0, 0, 0);
  rig.neck.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftShoulder.position.y = 0.265;
  rig.rightShoulder.position.y = 0.265;
  rig.leftShoulder.rotation.set(0, 0, 0.14);
  rig.leftElbow.rotation.set(-0.18, 0, 0);
  rig.rightShoulder.rotation.set(0, 0, -0.14);
  rig.rightElbow.rotation.set(-0.18, 0, 0);
  rig.leftHip.rotation.set(0, 0, 0);
  rig.leftKnee.rotation.set(0, 0, 0);
  rig.rightHip.rotation.set(0, 0, 0);
  rig.rightKnee.rotation.set(0, 0, 0);
}

// Smooth organic wave helper (adds subtle secondary groove)
function groove(x: number): number {
  return Math.sin(x) + 0.18 * Math.sin(x * 2.0 + 0.4);
}

export function applyAvatarAnimation(
  rig: AvatarRig,
  anim: ActiveAnimationState,
  elapsedSec: number,
  isWalking: boolean
) {
  resetPose(rig);

  // Subtle living motion for wings & floating halos
  if (rig.leftWing && rig.rightWing) {
    const flap = Math.sin(elapsedSec * (isWalking ? 5.2 : 2.6)) * (isWalking ? 0.24 : 0.14);
    rig.leftWing.rotation.y = 0.18 + flap;
    rig.rightWing.rotation.y = -0.18 - flap;
  }
  if (rig.haloGroup) {
    rig.haloGroup.position.y = 0.365 + Math.sin(elapsedSec * 2.4) * 0.016;
    rig.haloGroup.rotation.y = elapsedSec * 0.8;
  }

  if (isWalking) {
    const t = elapsedSec * 9.2;
    rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(t)) * 0.042;
    rig.pelvis.rotation.z = Math.sin(t) * 0.045;
    rig.pelvis.rotation.y = Math.sin(t) * 0.07;
    rig.leftHip.rotation.x = Math.sin(t) * 0.56;
    rig.rightHip.rotation.x = -Math.sin(t) * 0.56;
    rig.leftKnee.rotation.x = Math.max(0, -Math.sin(t - 0.35) * 0.72);
    rig.rightKnee.rotation.x = Math.max(0, Math.sin(t - 0.35) * 0.72);
    rig.leftShoulder.rotation.x = -Math.sin(t) * 0.48;
    rig.rightShoulder.rotation.x = Math.sin(t) * 0.48;
    rig.leftElbow.rotation.x = -0.35 - Math.max(0, Math.sin(t)) * 0.3;
    rig.rightElbow.rotation.x = -0.35 - Math.max(0, -Math.sin(t)) * 0.3;
    rig.chest.rotation.y = -Math.sin(t) * 0.12;
    rig.head.rotation.y = Math.sin(t) * 0.05;
    return;
  }

  if (anim.kind === 'idle' || anim.id === 'idle') {
    const b = Math.sin(elapsedSec * 1.9);
    const sway = Math.sin(elapsedSec * 0.85);
    rig.pelvis.position.x = sway * 0.025;
    rig.pelvis.position.y = 0.91 + b * 0.008;
    rig.pelvis.rotation.z = -sway * 0.025;
    rig.chest.rotation.x = b * 0.026;
    rig.chest.rotation.y = Math.sin(elapsedSec * 0.5) * 0.06;
    rig.head.rotation.y = Math.sin(elapsedSec * 0.65) * 0.14;
    rig.head.rotation.x = Math.sin(elapsedSec * 1.1) * 0.035;
    rig.leftShoulder.rotation.z = 0.16 + b * 0.02;
    rig.rightShoulder.rotation.z = -0.16 - b * 0.02;
    return;
  }

  const item = CATALOG_BY_ID[anim.id];
  const styleKey = item?.styleKey || 'basic_sway';
  const roleSign = anim.partnerRole === 'b' ? -1 : 1;
  const beatHz = ((item?.bpm || 120) / 60) * Math.PI;
  const t = (Date.now() - anim.startedAt) / 1000;
  const bt = t * beatHz;

  switch (styleKey) {
    // ===== 6 FREE DANCES =====
    case 'basic_sway':
      rig.pelvis.position.x = groove(bt * 0.5) * 0.11;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.055;
      rig.pelvis.rotation.y = Math.sin(bt * 0.5) * 0.16;
      rig.spine.rotation.z = -Math.sin(bt * 0.5 - 0.35) * 0.11;
      rig.chest.rotation.y = -Math.sin(bt * 0.5 - 0.3) * 0.14;
      rig.leftShoulder.rotation.set(-0.42 + Math.sin(bt) * 0.18, 0.1, 0.34 + Math.sin(bt * 0.5) * 0.14);
      rig.rightShoulder.rotation.set(-0.42 - Math.sin(bt) * 0.18, -0.1, -0.34 + Math.sin(bt * 0.5) * 0.14);
      rig.leftElbow.rotation.x = -0.82 - Math.sin(bt) * 0.15;
      rig.rightElbow.rotation.x = -0.82 + Math.sin(bt) * 0.15;
      rig.leftKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.18;
      rig.rightKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.18;
      rig.head.rotation.z = Math.sin(bt * 0.5 - 0.5) * 0.1;
      break;
    case 'side_step':
      rig.pelvis.position.x = groove(bt * 0.5) * 0.24;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.065;
      rig.leftHip.rotation.z = Math.max(0, Math.sin(bt * 0.5) * 0.26);
      rig.rightHip.rotation.z = Math.min(0, Math.sin(bt * 0.5) * 0.26);
      rig.leftKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.22;
      rig.rightKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.22;
      rig.chest.rotation.y = -Math.sin(bt * 0.5) * 0.22;
      rig.leftShoulder.rotation.set(-0.55 + Math.sin(bt) * 0.38, 0.12, 0.42);
      rig.rightShoulder.rotation.set(-0.55 - Math.sin(bt) * 0.38, -0.12, -0.42);
      rig.leftElbow.rotation.x = -1.18;
      rig.rightElbow.rotation.x = -1.18;
      rig.head.rotation.x = Math.sin(bt) * 0.09;
      break;
    case 'club_groove':
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.095;
      rig.pelvis.rotation.y = Math.sin(bt * 0.5) * 0.24;
      rig.chest.rotation.y = -Math.sin(bt * 0.5 - 0.3) * 0.32;
      rig.chest.rotation.x = 0.08 + Math.sin(bt) * 0.07;
      rig.head.rotation.x = Math.sin(bt - 0.3) * 0.18;
      rig.leftShoulder.rotation.set(-0.68 + Math.sin(bt) * 0.45, 0.18, 0.28);
      rig.rightShoulder.rotation.set(-0.68 - Math.sin(bt) * 0.45, -0.18, -0.28);
      rig.leftElbow.rotation.x = -1.28;
      rig.rightElbow.rotation.x = -1.28;
      rig.leftKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.3;
      rig.rightKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.3;
      break;
    case 'beat_bounce':
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt)) * 0.15;
      rig.chest.rotation.x = -0.08 + Math.sin(bt) * 0.09;
      rig.leftShoulder.rotation.set(-2.25 + Math.sin(bt) * 0.38, 0, 0.38);
      rig.rightShoulder.rotation.set(-2.25 + Math.sin(bt) * 0.38, 0, -0.38);
      rig.leftElbow.rotation.x = -0.4 + Math.cos(bt) * 0.22;
      rig.rightElbow.rotation.x = -0.4 + Math.cos(bt) * 0.22;
      rig.leftKnee.rotation.x = Math.max(0, -Math.sin(bt) * 0.36);
      rig.rightKnee.rotation.x = Math.max(0, -Math.sin(bt) * 0.36);
      break;
    case 'hands_up':
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.065;
      rig.pelvis.position.x = groove(bt * 0.5) * 0.14;
      rig.spine.rotation.z = -Math.sin(bt * 0.5 - 0.3) * 0.1;
      rig.leftShoulder.rotation.set(-2.65, 0, 0.28 + Math.sin(bt * 0.5) * 0.38);
      rig.rightShoulder.rotation.set(-2.65, 0, -0.28 + Math.sin(bt * 0.5) * 0.38);
      rig.leftElbow.rotation.z = Math.sin(bt) * 0.26;
      rig.rightElbow.rotation.z = -Math.sin(bt) * 0.26;
      rig.head.rotation.x = -0.16;
      break;
    case 'soft_wave':
      rig.pelvis.rotation.z = groove(bt * 0.5) * 0.15;
      rig.spine.rotation.z = Math.sin(bt * 0.5 - 0.65) * 0.17;
      rig.chest.rotation.z = Math.sin(bt * 0.5 - 1.25) * 0.17;
      rig.head.rotation.z = Math.sin(bt * 0.5 - 1.8) * 0.12;
      rig.leftShoulder.rotation.z = 0.95 + Math.sin(bt * 0.5) * 0.45;
      rig.rightShoulder.rotation.z = -0.95 + Math.sin(bt * 0.5) * 0.45;
      rig.leftElbow.rotation.z = Math.sin(bt * 0.5 - 0.85) * 0.58;
      rig.rightElbow.rotation.z = Math.sin(bt * 0.5 - 0.85) * 0.58;
      break;

    // ===== 30 VIP DANCES (COM FLUIDEZ E FOLLOW-THROUGH) =====
    case 'passinho':
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt * 1.4)) * 0.12;
      rig.pelvis.position.x = Math.sin(bt * 0.7) * 0.16;
      rig.pelvis.rotation.y = Math.sin(bt * 1.2) * 0.38;
      rig.chest.rotation.y = -Math.sin(bt * 1.2 - 0.25) * 0.28;
      rig.leftHip.rotation.x = Math.sin(bt * 1.6) * 0.55;
      rig.rightHip.rotation.x = -Math.sin(bt * 1.6) * 0.55;
      rig.leftKnee.rotation.x = Math.abs(Math.sin(bt * 1.6)) * 0.65;
      rig.rightKnee.rotation.x = Math.abs(Math.cos(bt * 1.6)) * 0.65;
      rig.leftShoulder.rotation.set(-0.92 + Math.cos(bt * 1.4) * 0.5, 0.15, 0.38);
      rig.rightShoulder.rotation.set(-0.92 - Math.cos(bt * 1.4) * 0.5, -0.15, -0.38);
      rig.leftElbow.rotation.x = -1.25;
      rig.rightElbow.rotation.x = -1.25;
      break;
    case 'funk_power':
      rig.pelvis.position.y = 0.84 - Math.abs(Math.sin(bt)) * 0.13;
      rig.spine.rotation.x = 0.26 + Math.sin(bt) * 0.14;
      rig.pelvis.rotation.x = Math.sin(bt) * 0.24;
      rig.chest.rotation.z = Math.sin(bt * 0.5) * 0.14;
      rig.leftShoulder.rotation.set(-1.12 + Math.sin(bt) * 0.4, 0.3, 0.58);
      rig.rightShoulder.rotation.set(-0.62 - Math.sin(bt) * 0.4, -0.3, -0.58);
      rig.leftElbow.rotation.x = -1.1;
      rig.rightElbow.rotation.x = -1.42;
      rig.leftHip.rotation.x = -0.38;
      rig.rightHip.rotation.x = -0.38;
      rig.leftKnee.rotation.x = 0.6;
      rig.rightKnee.rotation.x = 0.6;
      break;
    case 'moonwalk':
      rig.pelvis.position.z = Math.sin(bt * 0.42) * 0.28;
      rig.pelvis.position.y = 0.9 - Math.abs(Math.sin(bt)) * 0.035;
      rig.leftHip.rotation.x = Math.sin(bt) * 0.48;
      rig.rightHip.rotation.x = -Math.sin(bt) * 0.48;
      rig.leftKnee.rotation.x = Math.max(0, Math.sin(bt) * 0.72);
      rig.rightKnee.rotation.x = Math.max(0, -Math.sin(bt) * 0.72);
      rig.chest.rotation.x = 0.2;
      rig.head.rotation.x = -0.14;
      rig.rightShoulder.rotation.set(-1.35, 0, -0.32);
      rig.rightElbow.rotation.x = -0.92;
      rig.leftShoulder.rotation.set(-0.28, 0, 0.52);
      break;
    case 'shuffle':
      rig.pelvis.position.x = Math.sin(bt * 0.75) * 0.3;
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt * 1.5)) * 0.085;
      rig.leftHip.rotation.set(Math.sin(bt * 1.5) * 0.55, 0, 0.16);
      rig.rightHip.rotation.set(-Math.sin(bt * 1.5) * 0.55, 0, -0.16);
      rig.leftKnee.rotation.x = Math.max(0, -Math.sin(bt * 1.5) * 0.68);
      rig.rightKnee.rotation.x = Math.max(0, Math.sin(bt * 1.5) * 0.68);
      rig.chest.rotation.y = Math.sin(bt * 0.75) * 0.25;
      rig.leftShoulder.rotation.set(-0.62 + Math.sin(bt) * 0.58, 0, 0.38);
      rig.rightShoulder.rotation.set(-0.62 - Math.sin(bt) * 0.58, 0, -0.38);
      rig.leftElbow.rotation.x = -1.25;
      rig.rightElbow.rotation.x = -1.25;
      break;
    case 'samba':
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt * 1.5)) * 0.07;
      rig.pelvis.rotation.y = Math.sin(bt * 1.5) * 0.52;
      rig.pelvis.rotation.z = Math.cos(bt * 1.5) * 0.18;
      rig.chest.rotation.y = -Math.sin(bt * 1.5 - 0.3) * 0.34;
      rig.leftShoulder.rotation.set(-1.32, 0, 0.85 + Math.sin(bt) * 0.22);
      rig.rightShoulder.rotation.set(-1.32, 0, -0.85 - Math.sin(bt) * 0.22);
      rig.leftElbow.rotation.x = -0.82;
      rig.rightElbow.rotation.x = -0.82;
      rig.leftHip.rotation.x = Math.sin(bt * 1.5) * 0.34;
      rig.rightHip.rotation.x = -Math.sin(bt * 1.5) * 0.34;
      break;
    case 'hiphop_bounce':
      rig.pelvis.position.y = 0.83 - Math.abs(Math.sin(bt)) * 0.11;
      rig.spine.rotation.x = 0.22 + Math.sin(bt) * 0.12;
      rig.chest.rotation.z = groove(bt * 0.5) * 0.18;
      rig.head.rotation.x = Math.sin(bt - 0.25) * 0.18;
      rig.leftShoulder.rotation.set(-0.88, 0.12, 0.48 + Math.sin(bt) * 0.28);
      rig.rightShoulder.rotation.set(-0.88, -0.12, -0.48 - Math.sin(bt) * 0.28);
      rig.leftElbow.rotation.x = -1.42;
      rig.rightElbow.rotation.x = -1.42;
      rig.leftKnee.rotation.x = 0.45;
      rig.rightKnee.rotation.x = 0.45;
      break;
    case 'robot': {
      const q = Math.floor(t * 3.5);
      rig.chest.rotation.y = ((q % 3) - 1) * 0.45;
      rig.head.rotation.y = (((q + 1) % 3) - 1) * 0.42;
      rig.leftShoulder.rotation.set(q % 2 === 0 ? -1.55 : -0.4, 0, 0.45);
      rig.rightShoulder.rotation.set(q % 2 === 1 ? -1.55 : -0.4, 0, -0.45);
      rig.leftElbow.rotation.x = -1.5;
      rig.rightElbow.rotation.x = -1.5;
      break;
    }
    case 'poplock': {
      const snap = Math.tanh(Math.sin(bt * 1.2) * 5);
      rig.chest.rotation.z = snap * 0.24;
      rig.head.rotation.y = snap * 0.44;
      rig.leftShoulder.rotation.set(-1.12 * snap, 0, 0.68);
      rig.rightShoulder.rotation.set(1.12 * snap, 0, -0.68);
      rig.leftElbow.rotation.x = -1.3;
      rig.rightElbow.rotation.x = -1.3;
      rig.pelvis.position.y = 0.9 - Math.abs(snap) * 0.065;
      break;
    }
    case 'popstar_spin':
      rig.pelvis.rotation.y = bt * 0.85;
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt)) * 0.08;
      rig.leftShoulder.rotation.set(-2.05, 0, 0.72);
      rig.rightShoulder.rotation.set(-0.55, 0, -1.25);
      rig.leftElbow.rotation.x = -0.5;
      break;
    case 'body_wave':
      rig.pelvis.position.z = Math.sin(bt * 0.7) * 0.16;
      rig.spine.rotation.x = Math.sin(bt * 0.7 - 0.8) * 0.32;
      rig.chest.rotation.x = Math.sin(bt * 0.7 - 1.6) * 0.34;
      rig.head.rotation.x = Math.sin(bt * 0.7 - 2.3) * 0.28;
      rig.leftShoulder.rotation.set(-0.65, 0, 0.75 + Math.sin(bt * 0.7) * 0.32);
      rig.rightShoulder.rotation.set(-0.65, 0, -0.75 - Math.sin(bt * 0.7) * 0.32);
      break;
    case 'dab_beat': {
      const dab = Math.max(0, Math.sin(bt * 0.65));
      rig.pelvis.position.y = 0.91 - dab * 0.085;
      rig.chest.rotation.set(0.22 * dab, -0.52 * dab, 0.15 * dab);
      rig.head.rotation.set(0.45 * dab, -0.52 * dab, 0);
      rig.leftShoulder.rotation.set(-1.55 * dab, 0, 1.0 * dab + 0.15);
      rig.leftElbow.rotation.x = -1.6 * dab;
      rig.rightShoulder.rotation.set(-1.55 * dab, 0, -1.2 * dab - 0.15);
      break;
    }
    case 'rave_stomp':
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt * 1.4)) * 0.11;
      rig.leftHip.rotation.x = Math.max(0, Math.sin(bt * 1.4)) * 0.78;
      rig.rightHip.rotation.x = Math.max(0, -Math.sin(bt * 1.4)) * 0.78;
      rig.leftKnee.rotation.x = Math.max(0, Math.sin(bt * 1.4)) * 0.88;
      rig.rightKnee.rotation.x = Math.max(0, -Math.sin(bt * 1.4)) * 0.88;
      rig.leftShoulder.rotation.set(-1.65 + Math.sin(bt * 2) * 0.65, 0, 0.42);
      rig.rightShoulder.rotation.set(-1.65 - Math.sin(bt * 2) * 0.65, 0, -0.42);
      break;
    case 'voguing': {
      const pose = Math.floor(t * 2.2) % 4;
      rig.pelvis.rotation.y = pose % 2 === 0 ? 0.34 : -0.34;
      rig.leftShoulder.rotation.set(-1.85, 0, pose === 0 ? 1.25 : 0.32);
      rig.rightShoulder.rotation.set(-1.85, 0, pose === 1 ? -1.25 : -0.32);
      rig.leftElbow.rotation.set(-1.5, 0, pose === 2 ? 0.95 : 0);
      rig.rightElbow.rotation.set(-1.5, 0, pose === 3 ? -0.95 : 0);
      rig.head.rotation.z = (pose % 2 === 0 ? 1 : -1) * 0.28;
      break;
    }
    case 'salsa_solo':
      rig.pelvis.position.x = Math.sin(bt * 0.75) * 0.18;
      rig.pelvis.rotation.y = Math.sin(bt * 0.75) * 0.58;
      rig.chest.rotation.y = -Math.sin(bt * 0.75 - 0.3) * 0.38;
      rig.leftShoulder.rotation.set(-0.85, 0, 0.82 + Math.cos(bt) * 0.24);
      rig.rightShoulder.rotation.set(-1.12, 0, -0.72 - Math.cos(bt) * 0.24);
      rig.leftElbow.rotation.x = -1.2;
      rig.rightElbow.rotation.x = -1.0;
      break;
    case 'hip_roll':
      rig.pelvis.position.x = Math.cos(bt) * 0.15;
      rig.pelvis.position.z = Math.sin(bt) * 0.12;
      rig.pelvis.position.y = 0.89 - Math.abs(Math.sin(bt * 0.5)) * 0.06;
      rig.spine.rotation.z = -Math.cos(bt - 0.25) * 0.18;
      rig.leftShoulder.rotation.set(-1.62, 0, 0.65);
      rig.rightShoulder.rotation.set(-1.62, 0, -0.65);
      rig.leftElbow.rotation.x = -1.3;
      rig.rightElbow.rotation.x = -1.3;
      break;
    case 'drop_low': {
      const low = (Math.sin(bt * 0.5) + 1) * 0.5;
      rig.pelvis.position.y = 0.91 - low * 0.36;
      rig.leftHip.rotation.x = -low * 0.98;
      rig.rightHip.rotation.x = -low * 0.98;
      rig.leftKnee.rotation.x = low * 1.48;
      rig.rightKnee.rotation.x = low * 1.48;
      rig.chest.rotation.x = low * 0.25;
      rig.leftShoulder.rotation.set(-1.2 - low * 0.85, 0, 0.5);
      rig.rightShoulder.rotation.set(-1.2 - low * 0.85, 0, -0.5);
      break;
    }
    case 'toprock':
      rig.pelvis.position.x = Math.sin(bt * 0.7) * 0.22;
      rig.pelvis.rotation.y = Math.sin(bt * 0.7) * 0.54;
      rig.leftHip.rotation.x = Math.max(0, Math.sin(bt * 1.4)) * 0.58;
      rig.rightHip.rotation.x = Math.max(0, -Math.sin(bt * 1.4)) * 0.58;
      rig.leftShoulder.rotation.set(-1.42, 0, 1.05 + Math.sin(bt * 0.7) * 0.42);
      rig.rightShoulder.rotation.set(-1.42, 0, -1.05 + Math.sin(bt * 0.7) * 0.42);
      break;
    case 'freeze_bboy':
      rig.pelvis.position.y = 0.74;
      rig.pelvis.rotation.z = 0.58;
      rig.spine.rotation.z = -0.25;
      rig.leftShoulder.rotation.set(-2.4, 0, 0.85);
      rig.rightShoulder.rotation.set(-0.2, 0, -1.4);
      rig.leftHip.rotation.set(-0.9, 0, 0.4);
      rig.rightHip.rotation.set(0.3, 0, -0.8);
      rig.leftKnee.rotation.x = 1.2;
      break;
    case 'electric_slide':
      rig.pelvis.position.x = Math.sin(bt * 0.45) * 0.44;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.055;
      rig.chest.rotation.z = Math.cos(bt * 0.45) * 0.14;
      rig.leftShoulder.rotation.set(-0.55, 0, 0.58 + Math.sin(bt) * 0.22);
      rig.rightShoulder.rotation.set(-0.55, 0, -0.58 - Math.sin(bt) * 0.22);
      rig.leftElbow.rotation.x = -1.1;
      rig.rightElbow.rotation.x = -1.1;
      break;
    case 'disco_point': {
      const up = Math.sin(bt * 0.6) > 0 ? 1 : -1;
      rig.pelvis.position.x = Math.sin(bt * 0.6) * 0.15;
      rig.pelvis.rotation.z = Math.sin(bt * 0.6) * 0.12;
      rig.rightShoulder.rotation.set(up > 0 ? -2.75 : -0.35, 0, up > 0 ? -0.55 : -0.2);
      rig.leftShoulder.rotation.set(-0.2, 0, 0.85);
      rig.leftElbow.rotation.x = -1.5;
      break;
    }
    case 'house_footwork':
      rig.pelvis.position.y = 0.88 + Math.abs(Math.sin(bt * 1.8)) * 0.075;
      rig.leftHip.rotation.set(Math.sin(bt * 1.8) * 0.62, 0, Math.cos(bt * 0.9) * 0.22);
      rig.rightHip.rotation.set(-Math.sin(bt * 1.8) * 0.62, 0, -Math.cos(bt * 0.9) * 0.22);
      rig.leftKnee.rotation.x = Math.abs(Math.cos(bt * 1.8)) * 0.72;
      rig.rightKnee.rotation.x = Math.abs(Math.sin(bt * 1.8)) * 0.72;
      rig.leftShoulder.rotation.set(-0.7, 0, 0.65);
      rig.rightShoulder.rotation.set(-0.7, 0, -0.65);
      break;
    case 'jumpstyle':
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt * 1.2)) * 0.22;
      rig.leftHip.rotation.x = Math.sin(bt * 1.2) > 0 ? -0.92 : 0.45;
      rig.rightHip.rotation.x = Math.sin(bt * 1.2) > 0 ? 0.45 : -0.92;
      rig.leftShoulder.rotation.set(-1.35, 0, 0.52);
      rig.rightShoulder.rotation.set(-1.35, 0, -0.52);
      break;
    case 'helicopter':
      rig.pelvis.rotation.y = Math.sin(bt * 0.5) * 0.48;
      rig.leftShoulder.rotation.x = -bt * 2.2;
      rig.leftShoulder.rotation.z = 0.5;
      rig.rightShoulder.rotation.x = bt * 2.2;
      rig.rightShoulder.rotation.z = -0.5;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.06;
      break;
    case 'reggaeton':
      rig.pelvis.position.x = groove(bt * 0.8) * 0.12;
      rig.pelvis.rotation.x = Math.sin(bt * 1.6) * 0.22;
      rig.chest.rotation.y = -Math.sin(bt * 0.8 - 0.3) * 0.25;
      rig.leftShoulder.rotation.set(-0.92, 0, 0.38);
      rig.rightShoulder.rotation.set(-0.92, 0, -0.38);
      rig.leftElbow.rotation.x = -1.32;
      rig.rightElbow.rotation.x = -1.32;
      break;
    case 'tectonic':
      rig.leftShoulder.rotation.set(-2.35 + Math.sin(bt * 1.5) * 0.62, 0, 0.92);
      rig.rightShoulder.rotation.set(-2.35 - Math.sin(bt * 1.5) * 0.62, 0, -0.92);
      rig.leftElbow.rotation.x = -1.1 + Math.cos(bt * 1.5) * 0.72;
      rig.rightElbow.rotation.x = -1.1 - Math.cos(bt * 1.5) * 0.72;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.075;
      break;
    case 'king_walk':
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt * 0.9)) * 0.055;
      rig.chest.rotation.x = -0.14;
      rig.chest.rotation.y = Math.sin(bt * 0.9) * 0.28;
      rig.head.rotation.x = -0.08;
      rig.leftHip.rotation.x = Math.sin(bt * 0.9) * 0.38;
      rig.rightHip.rotation.x = -Math.sin(bt * 0.9) * 0.38;
      rig.leftShoulder.rotation.set(-0.25, 0, 0.38);
      rig.rightShoulder.rotation.set(-0.25, 0, -0.38);
      break;
    case 'shoulder_pop':
      rig.chest.rotation.z = Math.sin(bt * 2.2) * 0.14;
      rig.leftShoulder.position.y = 0.265 + Math.sin(bt * 2.2) * 0.038;
      rig.rightShoulder.position.y = 0.265 - Math.sin(bt * 2.2) * 0.038;
      rig.leftShoulder.rotation.set(-0.5, 0, 0.35);
      rig.rightShoulder.rotation.set(-0.5, 0, -0.35);
      rig.leftElbow.rotation.x = -1.3;
      rig.rightElbow.rotation.x = -1.3;
      break;
    case 'sertanejo':
      rig.pelvis.position.x = Math.sin(bt * 0.5) * 0.22;
      rig.pelvis.rotation.y = Math.sin(bt * 0.5) * 0.32;
      rig.rightShoulder.rotation.set(-2.22, 0, -0.5);
      rig.rightElbow.rotation.x = -0.9;
      rig.leftShoulder.rotation.set(-0.32, 0, 0.52);
      rig.leftHip.rotation.x = Math.max(0, Math.sin(bt)) * 0.34;
      break;
    case 'trap_flow':
      rig.pelvis.position.y = 0.87 - Math.abs(Math.sin(bt)) * 0.055;
      rig.chest.rotation.z = Math.sin(bt * 0.5) * 0.25;
      rig.head.rotation.x = Math.sin(bt) * 0.22;
      rig.leftShoulder.rotation.set(-0.92, 0.25, 0.32);
      rig.rightShoulder.rotation.set(-0.52, -0.25, -0.5);
      rig.leftElbow.rotation.x = -1.2;
      rig.rightElbow.rotation.x = -1.2;
      break;
    case 'headliner_show':
      rig.pelvis.rotation.y = Math.sin(bt * 0.5) * 0.72;
      rig.pelvis.position.y = 0.91 + Math.abs(Math.sin(bt)) * 0.14;
      rig.leftShoulder.rotation.set(-2.65 + Math.sin(bt) * 0.42, 0, 0.45);
      rig.rightShoulder.rotation.set(-2.65 - Math.sin(bt) * 0.42, 0, -0.45);
      rig.leftKnee.rotation.x = Math.max(0, -Math.sin(bt) * 0.45);
      rig.rightKnee.rotation.x = Math.max(0, -Math.sin(bt) * 0.45);
      break;

    // ===== ANIMAÇÕES SIMPLES =====
    case 'clap': {
      const c = Math.abs(Math.sin(t * 9.0));
      rig.leftShoulder.rotation.set(-1.38, 0.38 + c * 0.32, 0.14);
      rig.rightShoulder.rotation.set(-1.38, -0.38 - c * 0.32, -0.14);
      rig.leftElbow.rotation.x = -1.05;
      rig.rightElbow.rotation.x = -1.05;
      rig.chest.rotation.x = 0.06;
      rig.pelvis.position.y = 0.91 - c * 0.025;
      rig.head.rotation.x = -0.05 + c * 0.05;
      break;
    }
    case 'wave':
      rig.rightShoulder.rotation.set(-2.48, 0, -0.46 - Math.sin(t * 7.2) * 0.28);
      rig.rightElbow.rotation.z = -0.35 + Math.sin(t * 7.2 - 0.3) * 0.34;
      rig.chest.rotation.z = -0.07;
      rig.head.rotation.z = -0.12;
      break;
    case 'laugh':
      rig.chest.rotation.x = 0.16 + Math.abs(Math.sin(t * 10)) * 0.14;
      rig.head.rotation.x = -0.24 + Math.sin(t * 10) * 0.1;
      rig.leftShoulder.rotation.set(-0.78, 0.2, 0.25);
      rig.rightShoulder.rotation.set(-0.78, -0.2, -0.25);
      rig.leftElbow.rotation.x = -1.45;
      rig.rightElbow.rotation.x = -1.45;
      break;
    case 'blow_kiss': {
      const phase = (t % 2.4) / 2.4;
      const send = Math.max(0, Math.min(1, (phase - 0.35) * 2.4));
      rig.rightShoulder.rotation.set(-1.58 - send * 0.25, -0.15 * (1 - send), -0.15 - send * 0.36);
      rig.rightElbow.rotation.x = -1.72 + send * 1.48;
      rig.chest.rotation.x = -0.06 * send;
      rig.head.rotation.x = -0.08 + Math.sin(phase * Math.PI) * 0.14;
      rig.leftShoulder.rotation.z = 0.28;
      break;
    }
    case 'self_hug':
      rig.leftShoulder.rotation.set(-1.25, 0.56, 0.15);
      rig.rightShoulder.rotation.set(-1.25, -0.56, -0.15);
      rig.leftElbow.rotation.x = -1.5;
      rig.rightElbow.rotation.x = -1.5;
      rig.chest.rotation.z = Math.sin(t * 2.5) * 0.08;
      break;
    case 'heart':
      rig.leftShoulder.rotation.set(-2.5, 0.2, 0.5);
      rig.rightShoulder.rotation.set(-2.5, -0.2, -0.5);
      rig.leftElbow.rotation.set(0, 0, -1.0);
      rig.rightElbow.rotation.set(0, 0, 1.0);
      rig.head.rotation.x = -0.1;
      rig.pelvis.position.y = 0.91 + Math.sin(t * 3.5) * 0.02;
      break;
    case 'bow': {
      const bend = Math.sin(Math.min(Math.PI, (t % 3.0) * 1.4)) * 0.85;
      rig.spine.rotation.x = bend;
      rig.chest.rotation.x = bend * 0.3;
      rig.rightShoulder.rotation.set(-0.9 * bend, -0.4 * bend, -0.2);
      break;
    }
    case 'vip_pose':
      rig.pelvis.rotation.y = 0.28;
      rig.chest.rotation.y = -0.18;
      rig.leftShoulder.rotation.set(-1.05, 0.5, 0.2);
      rig.rightShoulder.rotation.set(-1.05, -0.5, -0.2);
      rig.leftElbow.rotation.x = -1.5;
      rig.rightElbow.rotation.x = -1.5;
      rig.head.rotation.x = -0.06;
      break;

    // ===== 12 DUO ANIMATIONS =====
    case 'duo_highfive': {
      const p = Math.sin(t * 2.8);
      rig.rightShoulder.rotation.set(-2.08 - p * 0.35, 0, -0.2);
      rig.rightElbow.rotation.x = -0.35;
      rig.pelvis.position.y = 0.91 + Math.max(0, p) * 0.085;
      break;
    }
    case 'duo_handshake':
      rig.rightShoulder.rotation.set(-1.05, -0.1, -0.1);
      rig.rightElbow.rotation.x = -0.55 + Math.sin(t * 5.0) * 0.18;
      rig.chest.rotation.x = 0.08;
      break;
    case 'duo_hug':
      rig.chest.rotation.x = 0.16;
      rig.leftShoulder.rotation.set(-1.25, 0.45, 0.2);
      rig.rightShoulder.rotation.set(-1.25, -0.45, -0.2);
      rig.leftElbow.rotation.x = -1.1;
      rig.rightElbow.rotation.x = -1.1;
      rig.head.rotation.z = 0.22 * roleSign;
      rig.pelvis.rotation.z = Math.sin(t * 1.8) * 0.06;
      break;
    case 'duo_kiss':
      rig.chest.rotation.x = 0.22;
      rig.head.rotation.set(-0.08, 0.18 * roleSign, 0.16 * roleSign);
      rig.leftShoulder.rotation.set(-1.35, 0.35, 0.25);
      rig.rightShoulder.rotation.set(-1.35, -0.35, -0.25);
      rig.leftElbow.rotation.x = -1.0;
      rig.rightElbow.rotation.x = -1.0;
      break;
    case 'duo_slowdance':
      rig.pelvis.rotation.z = Math.sin(t * 1.8) * 0.09 * roleSign;
      rig.pelvis.position.z = Math.sin(t * 1.8) * 0.06 * roleSign;
      rig.leftShoulder.rotation.set(-1.2, 0.3, 0.25);
      rig.rightShoulder.rotation.set(-1.2, -0.3, -0.25);
      rig.leftElbow.rotation.x = -0.95;
      rig.rightElbow.rotation.x = -0.95;
      rig.head.rotation.z = 0.15 * roleSign;
      break;
    case 'duo_funk':
      rig.pelvis.position.y = 0.86 - Math.abs(Math.sin(t * 6.8)) * 0.12;
      rig.pelvis.rotation.y = Math.sin(t * 3.4) * 0.4 * roleSign;
      rig.leftShoulder.rotation.set(-0.9 + Math.sin(t * 6.8) * 0.4, 0, 0.45);
      rig.rightShoulder.rotation.set(-0.9 - Math.sin(t * 6.8) * 0.4, 0, -0.45);
      rig.leftElbow.rotation.x = -1.2;
      rig.rightElbow.rotation.x = -1.2;
      break;
    case 'duo_tango':
      if (roleSign > 0) {
        rig.chest.rotation.x = 0.22;
        rig.leftShoulder.rotation.set(-1.5, 0.2, 0.4);
        rig.rightShoulder.rotation.set(-1.1, -0.3, -0.4);
      } else {
        rig.chest.rotation.x = -0.48;
        rig.pelvis.position.y = 0.82;
        rig.leftShoulder.rotation.set(-1.4, 0.2, 0.3);
        rig.rightShoulder.rotation.set(-2.1, -0.2, -0.5);
      }
      break;
    case 'duo_toast': {
      const clink = Math.sin(t * 2.5);
      rig.rightShoulder.rotation.set(-1.65 - Math.max(0, clink) * 0.25, -0.1, -0.15);
      rig.rightElbow.rotation.x = -0.6;
      rig.head.rotation.z = -0.08 * roleSign;
      break;
    }
    case 'duo_selfie':
      rig.head.rotation.z = -0.22 * roleSign;
      rig.rightShoulder.rotation.set(-1.75, 0, -0.25);
      rig.rightElbow.rotation.x = -0.45;
      rig.leftShoulder.rotation.set(-0.85, 0.4, 0.25);
      rig.pelvis.position.y = 0.91 - 0.04;
      break;
    case 'duo_piggyback':
      if (roleSign > 0) {
        rig.chest.rotation.x = 0.28;
        rig.leftShoulder.rotation.set(-0.5, 0.4, 0.3);
        rig.rightShoulder.rotation.set(-0.5, -0.4, -0.3);
      } else {
        rig.pelvis.position.y = 1.26;
        rig.pelvis.position.z = -0.16;
        rig.leftHip.rotation.x = -1.2;
        rig.rightHip.rotation.x = -1.2;
        rig.leftShoulder.rotation.set(-1.5, 0.3, 0.2);
        rig.rightShoulder.rotation.set(-1.5, -0.3, -0.2);
      }
      break;
    case 'duo_salsa':
      rig.pelvis.rotation.y = Math.sin(t * 4.5) * 0.55 * roleSign;
      rig.pelvis.position.x = Math.sin(t * 2.25) * 0.16 * roleSign;
      rig.leftShoulder.rotation.set(-1.35, 0.2, 0.55);
      rig.rightShoulder.rotation.set(-1.35, -0.2, -0.55);
      rig.leftElbow.rotation.x = -0.8;
      rig.rightElbow.rotation.x = -0.8;
      break;
    case 'duo_royalbow': {
      const b = Math.sin(Math.min(Math.PI, (t % 3.2) * 1.3)) * 0.72;
      rig.spine.rotation.x = b;
      rig.rightShoulder.rotation.set(-0.8 * b, -0.4, -0.25);
      rig.leftShoulder.rotation.set(0.2, 0, 0.6);
      break;
    }
    // ===== PASSINHO DO ROMANO & NOVAS DANÇAS =====
    case 'passinho_romano': {
      const fast = bt * 1.45;
      rig.pelvis.position.x = Math.sin(fast * 0.5) * 0.18;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(fast)) * 0.095;
      rig.pelvis.rotation.y = Math.sin(fast * 0.5) * 0.34;
      rig.pelvis.rotation.z = Math.sin(fast * 0.5) * 0.12;
      rig.spine.rotation.x = 0.12 + Math.sin(fast) * 0.06;
      rig.chest.rotation.y = -Math.sin(fast * 0.5) * 0.38;
      // Iconic sharp crossed/waving arms like Passinho do Romano
      rig.leftShoulder.rotation.set(-1.15 + Math.sin(fast) * 0.35, 0.4, 0.72 + Math.cos(fast) * 0.38);
      rig.leftElbow.rotation.x = -1.25 + Math.sin(fast * 2) * 0.3;
      rig.rightShoulder.rotation.set(-1.15 - Math.sin(fast) * 0.35, -0.4, -0.72 + Math.cos(fast) * 0.38);
      rig.rightElbow.rotation.x = -1.25 - Math.sin(fast * 2) * 0.3;
      // Rapid alternating heel-toe kicks
      rig.leftHip.rotation.x = Math.sin(fast) * 0.58;
      rig.leftHip.rotation.z = Math.max(0, Math.sin(fast * 0.5) * 0.25);
      rig.leftKnee.rotation.x = Math.max(0, -Math.sin(fast) * 0.92);
      rig.rightHip.rotation.x = -Math.sin(fast) * 0.58;
      rig.rightHip.rotation.z = Math.min(0, Math.sin(fast * 0.5) * 0.25);
      rig.rightKnee.rotation.x = Math.max(0, Math.sin(fast) * 0.92);
      rig.head.rotation.y = Math.sin(fast * 0.5) * 0.22;
      rig.head.rotation.z = Math.cos(fast * 0.5) * 0.1;
      break;
    }
    case 'mandrake_step':
      rig.pelvis.position.x = groove(bt * 0.5) * 0.14;
      rig.pelvis.position.y = 0.89 - Math.abs(Math.sin(bt)) * 0.08;
      rig.chest.rotation.x = 0.14;
      rig.chest.rotation.y = Math.sin(bt * 0.5) * 0.28;
      rig.leftShoulder.rotation.set(-0.9 + Math.sin(bt) * 0.28, 0.25, 0.38);
      rig.rightShoulder.rotation.set(-0.9 - Math.sin(bt) * 0.28, -0.25, -0.38);
      rig.leftElbow.rotation.x = -1.1;
      rig.rightElbow.rotation.x = -1.1;
      rig.leftHip.rotation.x = Math.sin(bt) * 0.34;
      rig.rightHip.rotation.x = -Math.sin(bt) * 0.34;
      rig.leftKnee.rotation.x = Math.abs(Math.sin(bt)) * 0.42;
      rig.rightKnee.rotation.x = Math.abs(Math.cos(bt)) * 0.42;
      break;
    case 'brega_funk':
      rig.pelvis.rotation.z = Math.sin(bt) * 0.28;
      rig.pelvis.position.x = Math.sin(bt) * 0.15;
      rig.pelvis.position.y = 0.88 - Math.abs(Math.sin(bt * 2)) * 0.05;
      rig.chest.rotation.y = -Math.sin(bt) * 0.24;
      rig.leftShoulder.rotation.set(-0.7, 0.1, 0.65 + Math.sin(bt) * 0.25);
      rig.rightShoulder.rotation.set(-0.7, -0.1, -0.65 + Math.sin(bt) * 0.25);
      rig.leftElbow.rotation.x = -0.9;
      rig.rightElbow.rotation.x = -0.9;
      rig.leftKnee.rotation.x = 0.16 + Math.abs(Math.sin(bt)) * 0.22;
      rig.rightKnee.rotation.x = 0.16 + Math.abs(Math.cos(bt)) * 0.22;
      break;
    case 'pisadinha':
      rig.pelvis.position.x = Math.sin(bt * 0.5) * 0.26;
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.06;
      rig.leftHip.rotation.z = Math.max(0, Math.sin(bt * 0.5) * 0.3);
      rig.rightHip.rotation.z = Math.min(0, Math.sin(bt * 0.5) * 0.3);
      rig.leftShoulder.rotation.set(-0.85, 0.2, 0.45);
      rig.rightShoulder.rotation.set(-0.85, -0.2, -0.45);
      rig.leftElbow.rotation.x = -1.2;
      rig.rightElbow.rotation.x = -1.2;
      rig.chest.rotation.z = -Math.sin(bt * 0.5) * 0.1;
      break;
    case 'kuduro':
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt * 1.4)) * 0.11;
      rig.leftHip.rotation.x = Math.sin(bt * 1.4) * 0.62;
      rig.rightHip.rotation.x = -Math.sin(bt * 1.4) * 0.62;
      rig.leftKnee.rotation.x = Math.max(0, -Math.sin(bt * 1.4) * 0.8);
      rig.rightKnee.rotation.x = Math.max(0, Math.sin(bt * 1.4) * 0.8);
      rig.leftShoulder.rotation.set(-1.35 + Math.cos(bt * 1.4) * 0.5, 0.1, 0.55);
      rig.rightShoulder.rotation.set(-1.35 - Math.cos(bt * 1.4) * 0.5, -0.1, -0.55);
      break;

    // ===== SENTAR (CADEIRA, BANQUETA, SOFÁ) =====
    case 'sit_chair':
      rig.pelvis.position.set(0, 0.56, 0.04);
      rig.leftHip.rotation.x = -1.48;
      rig.rightHip.rotation.x = -1.48;
      rig.leftKnee.rotation.x = 1.48;
      rig.rightKnee.rotation.x = 1.48;
      rig.spine.rotation.x = -0.05 + Math.sin(elapsedSec * 1.6) * 0.02;
      rig.leftShoulder.rotation.set(-0.32, 0.1, 0.2);
      rig.rightShoulder.rotation.set(-0.32, -0.1, -0.2);
      rig.leftElbow.rotation.x = -0.9;
      rig.rightElbow.rotation.x = -0.9;
      rig.head.rotation.y = Math.sin(elapsedSec * 0.7) * 0.16;
      break;
    case 'sit_stool':
      rig.pelvis.position.set(0, 0.76, 0.04);
      rig.leftHip.rotation.x = -1.18;
      rig.rightHip.rotation.x = -1.18;
      rig.leftKnee.rotation.x = 1.25;
      rig.rightKnee.rotation.x = 1.25;
      rig.leftShoulder.rotation.set(-0.55, 0.18, 0.26);
      rig.rightShoulder.rotation.set(-0.45, -0.12, -0.22);
      rig.leftElbow.rotation.x = -1.05;
      rig.rightElbow.rotation.x = -0.8;
      rig.head.rotation.y = Math.sin(elapsedSec * 0.8) * 0.18;
      break;
    case 'sit_relax':
      rig.pelvis.position.set(0, 0.56, 0.08);
      rig.spine.rotation.x = -0.22 + Math.sin(elapsedSec * 1.4) * 0.025;
      rig.leftHip.rotation.set(-1.38, 0, 0.14);
      rig.rightHip.rotation.set(-1.38, 0, -0.14);
      rig.leftKnee.rotation.x = 1.15;
      rig.rightKnee.rotation.x = 1.15;
      rig.leftShoulder.rotation.set(-0.18, 0, 0.55);
      rig.rightShoulder.rotation.set(-0.18, 0, -0.55);
      rig.leftElbow.rotation.x = -0.5;
      rig.rightElbow.rotation.x = -0.5;
      rig.head.rotation.x = 0.16;
      break;
    case 'sit_vip':
      rig.pelvis.position.set(0, 0.57, 0.05);
      rig.pelvis.rotation.y = 0.15;
      rig.leftHip.rotation.set(-1.5, 0, 0.22);
      rig.rightHip.rotation.set(-1.35, 0, -0.12);
      rig.leftKnee.rotation.x = 1.4;
      rig.rightKnee.rotation.x = 1.2;
      rig.chest.rotation.x = -0.1;
      rig.rightShoulder.rotation.set(-0.95, -0.42, -0.32);
      rig.rightElbow.rotation.x = -1.1;
      rig.leftShoulder.rotation.set(-0.2, 0.1, 0.62);
      break;
    case 'sit_crossed':
      rig.pelvis.position.set(0, 0.56, 0.05);
      rig.leftHip.rotation.set(-1.52, 0, -0.05);
      rig.leftKnee.rotation.x = 1.5;
      rig.rightHip.rotation.set(-1.68, 0.35, -0.18);
      rig.rightKnee.rotation.x = 1.22;
      rig.spine.rotation.x = -0.08;
      rig.leftShoulder.rotation.set(-0.55, 0.28, 0.18);
      rig.rightShoulder.rotation.set(-0.55, -0.28, -0.18);
      rig.leftElbow.rotation.x = -1.2;
      rig.rightElbow.rotation.x = -1.2;
      rig.head.rotation.z = Math.sin(elapsedSec * 0.9) * 0.06;
      break;

    // ===== DEITAR (LOUNGE, SOFÁS, PISTA) =====
    case 'lie_back':
      rig.pelvis.position.set(0, 0.17, 0);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.leftHip.rotation.z = 0.08;
      rig.rightHip.rotation.z = -0.08;
      rig.leftShoulder.rotation.set(0.1, 0, 0.48);
      rig.rightShoulder.rotation.set(0.1, 0, -0.48);
      rig.leftElbow.rotation.x = -0.45;
      rig.rightElbow.rotation.x = -0.45;
      rig.head.rotation.x = 0.18 + Math.sin(elapsedSec * 1.4) * 0.04;
      break;
    case 'lie_side':
      rig.pelvis.position.set(0, 0.22, 0);
      rig.pelvis.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
      rig.chest.rotation.y = 0.12;
      rig.leftHip.rotation.x = -0.35;
      rig.leftKnee.rotation.x = 0.7;
      rig.rightHip.rotation.x = -0.18;
      rig.rightKnee.rotation.x = 0.4;
      rig.rightShoulder.rotation.set(-0.85, 0, -0.35);
      rig.rightElbow.rotation.x = -1.1;
      rig.leftShoulder.rotation.set(-0.2, 0, 0.25);
      break;
    case 'lie_stretch':
      rig.pelvis.position.set(0, 0.16, 0);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.leftShoulder.rotation.set(-2.65, 0, 0.22);
      rig.rightShoulder.rotation.set(-2.65, 0, -0.22);
      rig.leftElbow.rotation.x = -0.12;
      rig.rightElbow.rotation.x = -0.12;
      rig.head.rotation.x = Math.sin(elapsedSec * 1.5) * 0.06;
      break;
    case 'lie_chill':
      rig.pelvis.position.set(0, 0.18, 0);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.leftHip.rotation.x = -0.55;
      rig.leftKnee.rotation.x = 1.05;
      rig.rightHip.rotation.set(-0.1, 0, -0.12);
      rig.leftShoulder.rotation.set(-2.25, 0.25, 0.95);
      rig.rightShoulder.rotation.set(-2.25, -0.25, -0.95);
      rig.leftElbow.rotation.x = -1.5;
      rig.rightElbow.rotation.x = -1.5;
      break;
    case 'lie_mermaid':
      rig.pelvis.position.set(0, 0.22, 0);
      rig.pelvis.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
      rig.spine.rotation.x = 0.25;
      rig.leftHip.rotation.x = -0.42;
      rig.leftKnee.rotation.x = 0.85;
      rig.rightHip.rotation.x = -0.3;
      rig.rightKnee.rotation.x = 0.6;
      rig.leftShoulder.rotation.set(-1.3, 0.2, 0.55);
      rig.leftElbow.rotation.x = -1.1;
      rig.rightShoulder.rotation.set(-0.35, 0, -0.45);
      rig.head.rotation.y = Math.sin(elapsedSec * 0.8) * 0.14;
      break;
    case 'lie_drama':
      rig.pelvis.position.set(0, 0.17, 0);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.leftHip.rotation.set(-0.65, 0, 0.2);
      rig.leftKnee.rotation.x = 1.1;
      rig.rightHip.rotation.set(0, 0, -0.32);
      rig.leftShoulder.rotation.set(-1.55, 0.4, 0.8);
      rig.rightShoulder.rotation.set(-2.4, -0.3, -0.6);
      rig.head.rotation.z = 0.25 + Math.sin(elapsedSec * 1.6) * 0.08;
      break;
    case 'lie_star':
      rig.pelvis.position.set(0, 0.16, 0);
      rig.pelvis.rotation.x = -Math.PI / 2;
      rig.leftHip.rotation.z = 0.48;
      rig.rightHip.rotation.z = -0.48;
      rig.leftShoulder.rotation.set(-1.9, 0, 1.05);
      rig.rightShoulder.rotation.set(-1.9, 0, -1.05);
      rig.head.rotation.x = Math.sin(elapsedSec * 1.2) * 0.06;
      break;

    default:
      rig.pelvis.position.y = 0.91 - Math.abs(Math.sin(bt)) * 0.05;
      rig.chest.rotation.y = Math.sin(bt * 0.5) * 0.25;
      break;
  }
}
