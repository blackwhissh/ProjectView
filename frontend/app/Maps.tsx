import { ReactFlow, Background, Controls } from "@xyflow/react";
import { Finding, colors, groups } from "./data";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Line } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

function Label({ text, offset }: { text: string; offset: number }) {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    ctx.font = "500 32px Arial";
    c.width = Math.ceil(ctx.measureText(text).width) + 20;
    c.height = 48;
    ctx.fillStyle = "#0a091bbb";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = "500 32px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 10, 35);
    const texture = new CanvasTexture(c);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [text]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite
      position={[0, offset, 0]}
      scale={[map.image.width / 140, 0.34, 1]}
      renderOrder={2}
    >
      <spriteMaterial
        map={map}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}
type Props = { items: Finding[]; inspect: (n: Finding) => void; name: string };
function color(n: Finding) {
  return colors[groups.indexOf(n.kind)] || "#aaaac2";
}
function parent(items: Finding[], n: Finding) {
  const related = items.filter((x) => x.name === n.parent && x !== n);
  return items.indexOf(related.find((x) => x.file === n.file) || related[0]);
}
export function Diagram({ items, inspect, name }: Props) {
  const reduce = useReducedMotion();
  const nodes = items.map((n, i) => ({
    id: String(i),
    position: { x: (i % 4) * 240, y: Math.floor(i / 4) * 144 },
    data: { label: n.name },
    style: {
      borderColor: color(n),
      background: "#151526",
      color: "white",
      padding: 14,
      width: 180,
      borderRadius: 10,
    },
  }));
  const edges = items.flatMap((n, i) => {
    const j = parent(items, n);
    return j < 0
      ? []
      : [
          {
            id: "e" + i,
            source: String(j),
            target: String(i),
            animated: !reduce,
            style: { stroke: color(n) },
          },
        ];
  });
  return (
    <ReactFlow
      aria-label={name}
      nodes={nodes}
      edges={edges}
      fitView
      className="dark"
      nodesConnectable={false}
      nodesDraggable={false}
      onNodeClick={(_, n) => inspect(items[Number(n.id)])}
      onEdgeClick={(_, e) => inspect(items[Number(e.target)])}
    >
      <Controls showInteractive={false} />
      <Background />
    </ReactFlow>
  );
}
export function Universe({ items, inspect, name }: Props) {
  const reduce = useReducedMotion();
  const points = items.map((n, i): [number, number, number] => {
    let a = i * 2.39996,
      r = 2.5 + 0.13 * i;
    return [r * Math.cos(a), r * Math.sin(a) * 0.64, 1.3 * Math.sin(i * 3.71)];
  });
  return (
    <Canvas camera={{ position: [0, 0, 13], fov: 48 }} dpr={[1, 1.5]}>
      <Stars radius={60} depth={40} count={2500} speed={reduce ? 0 : 0.35} />
      <ambientLight intensity={0.48} />
      <pointLight position={[0, 0, 0]} intensity={70} color="#dfceff" />
      <mesh>
        <sphereGeometry args={[0.87, 48, 48]} />
        <meshStandardMaterial emissive="#a473ff" emissiveIntensity={2} />
        <Label text={name} offset={0} />
      </mesh>
      {items.map((n, i) => (
        <group key={i}>
          <Line
            points={[points[parent(items, n)] || [0, 0, 0], points[i]]}
            color={color(n)}
            transparent
            opacity={0.45}
          />
          <mesh
            position={points[i]}
            onClick={(e) => {
              e.stopPropagation();
              inspect(n);
            }}
          >
            <sphereGeometry args={[0.23, 32, 32]} />
            <meshStandardMaterial
              color={color(n)}
              emissive={color(n)}
              emissiveIntensity={0.45}
            />
            <Label text={n.name.slice(0, 27)} offset={-0.42} />
          </mesh>
        </group>
      ))}
      <OrbitControls
        autoRotate={!reduce}
        autoRotateSpeed={0.22}
        minDistance={3}
        maxDistance={32}
      />
    </Canvas>
  );
}
