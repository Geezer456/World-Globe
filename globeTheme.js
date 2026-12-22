// Globe 12 — Renk skalaları ve metin normalizasyonu
import * as THREE from 'three';

function normalizeTr(str) {
  return String(str || '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}

function tempToColor(tempC) {
  const clamped = Math.max(-25, Math.min(32, tempC));
  const t = (clamped + 25) / 57;

  const color = new THREE.Color();
  if (t < 0.35) {
    color.setHSL(0.58 - (t / 0.35) * 0.18, 0.85, 0.5);
  } else if (t < 0.7) {
    color.setHSL(0.40 - ((t - 0.35) / 0.35) * 0.25, 0.85, 0.52);
  } else {
    color.setHSL(0.15 - ((t - 0.7) / 0.3) * 0.15, 0.9, 0.52);
  }
  return color;
}

function buildRainfallColor(mm) {
  const rainNorm = Math.min(1, Math.max(0, (mm - 150) / 2450));
  return new THREE.Color().setHSL(
    0.13 + rainNorm * 0.45,
    0.82,
    0.52 - rainNorm * 0.08
  );
}

function buildClimateLabelAndColor(latDeg, avgTempC, rainMm) {
  const absLat = Math.abs(latDeg);
  let label = 'Ilıman';
  const color = new THREE.Color();

  if (absLat < 15 && avgTempC >= 18) {
    label = rainMm >= 1400 ? 'Ekvatoral / Nemli' : 'Tropikal';
    color.setHSL(0.36, 0.78, 0.44);
  } else if (rainMm < 350 || (absLat >= 15 && absLat <= 35 && rainMm < 600)) {
    label = 'Kurak / Kurakçıl';
    color.setHSL(0.10, 0.85, 0.54);
  } else if (absLat >= 60 || avgTempC < 0) {
    label = 'Kutup / Soğuk';
    color.setHSL(0.56, 0.75, 0.62);
  } else {
    label = 'Ilıman';
    color.setHSL(0.25, 0.68, 0.46);
  }

  return { label, color };
}

export { normalizeTr, tempToColor, buildRainfallColor, buildClimateLabelAndColor };
