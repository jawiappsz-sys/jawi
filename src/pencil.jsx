import React from "react";
import { Vector3, Euler } from "three";
import { interpolate } from "remotion";

// Hexagonal lacquered pencil. Project only the visible faces; no GPU context required.
const rings = [
  [0, 0.25],
  [9, 3.2],
  [31, 10],
  [106, 10],
  [107, 11],
  [110, 11],
  [111, 10],
  [114, 10],
  [115, 11],
  [119, 11],
  [120, 10],
  [132, 10],
  [135, 8],
  [136, 0],
];
const shades = [
  "#352946",
  "#ffd3a2",
  "#ffb209",
  "#935005",
  "#b6c8f5",
  "#708bbd",
  "#d7e0fc",
  "#7287a8",
  "#e5edff",
  "#976398",
  "#ff579a",
  "#ff78a8",
  "#ff95c3",
];
function Pencil({ x, y, t }) {
  const angles = new Euler(0.38, 0.22, -0.64 + Math.sin(t / 14) * 0.055, "ZXY");
  const points = rings.map(([z, r]) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + t / 52) * Math.PI) / 4;
      return new Vector3(Math.cos(a) * r, z, Math.sin(a) * r).applyEuler(
        angles,
      );
    }),
  );
  const faces = [];
  points.slice(1).forEach((row, k) =>
    row.forEach((v, i) => {
      const j = (i + 1) % 8,
        pts = [points[k][i], points[k][j], row[j], v];
      const n = new Vector3()
        .subVectors(row[j], v)
        .cross(new Vector3().subVectors(v, points[k][i]))
        .normalize();
      if (n.z > 0) return;
      const rgb = parseInt(shades[k].slice(1), 16);
      const c = [16, 8, 0].map((s) =>
        Math.min(
          255,
          Math.round(((rgb >> s) & 255) * (0.82 - 0.26 * n.z + 0.23 * n.x)),
        ),
      );
      faces.push(
        <polygon
          key={k + "-" + i}
          points={pts.map((p) => p.x + "," + -p.y).join(" ")}
          fill={"rgb(" + c + ")"}
          stroke={"rgb(" + c + ")"}
          strokeWidth=".6"
        />,
      );
    }),
  );
  return (
    <g
      transform={"translate(" + x + "," + y + ")"}
      style={{ filter: "drop-shadow(3px 5px 3px #41125040)" }}
    >
      {faces}
    </g>
  );
}
const strokes = {
  ا: [
    [295, 72],
    [297, 97],
    [298, 126],
    [298, 161],
  ],
  ب: [
    [368, 126],
    [380, 175],
    [253, 180],
    [228, 136],
  ],
  ت: [
    [368, 126],
    [380, 175],
    [253, 180],
    [228, 136],
  ],
  ث: [
    [368, 126],
    [380, 175],
    [253, 180],
    [228, 136],
  ],
  ر: [
    [332, 138],
    [346, 165],
    [308, 200],
    [257, 198],
  ],
  ز: [
    [332, 138],
    [346, 165],
    [308, 200],
    [257, 198],
  ],
};
const dots = {
  ب: [[300, 197]],
  ت: [
    [291, 121],
    [314, 121],
  ],
  ث: [
    [291, 121],
    [314, 121],
    [302, 102],
  ],
  ز: [[325, 109]],
};
export function Write({ letter, frame }) {
  const path = strokes[letter],
    d = "M" + path[0] + " C" + path.slice(1).join(" ");
  const u = interpolate(frame, [6, 43], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pt = [0, 1].map((i) =>
    path.reduce(
      (a, p, k) => a + p[i] * [1, 3, 3, 1][k] * u ** k * (1 - u) ** (3 - k),
      0,
    ),
  );
  const marks = dots[letter] || [];
  let pos = pt;
  marks.forEach((m, i) => {
    const f = Math.max(0, Math.min(1, (frame - 45 - i * 8) / 6));
    pos = m.map((v, j) => pos[j] * (1 - f) + v * f);
  });
  return (
    <svg viewBox="0 0 600 244" width="100%" height="100%">
      {[68, 116, 164, 212].map((y) => (
        <path
          d={"M0 " + y + "H600"}
          key={y}
          stroke={y === 164 ? "#906aca" : "#dfdbef"}
          strokeWidth={y === 164 ? 3 : 1.5}
        />
      ))}
      <path d="M50 0V244" stroke="#ffb8b8" strokeWidth="2" />
      <path
        d={d}
        fill="none"
        stroke="#e0d6f7"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - u}
        stroke="#5623ad"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {marks.map(([x, y], i) => (
        <rect
          key={i}
          transform={"translate(" + x + " " + y + ") rotate(45)"}
          width="14"
          height="14"
          x="-7"
          y="-7"
          rx="2"
          fill={frame >= 51 + 8 * i ? "#db3976" : "#f4cddd"}
        />
      ))}
      <Pencil
        x={pos[0] + Math.max(0, frame - 69) * 5}
        y={pos[1] - Math.max(0, frame - 69) * 3}
        t={frame}
      />
    </svg>
  );
}
