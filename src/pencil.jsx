import React from "react";
import { Vector3, Euler } from "three";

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
export function Pencil({ x, y, t }) {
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
