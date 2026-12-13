const PRATA = { color: "#a8824a", metalness: 0.85, roughness: 0.3 };

export function Diapasao() {
  return (
    <group rotation={[0, 0, -0.25]} position={[0, -0.1, 0]}>
      {[-0.26, 0.26].map((x) => (
        <mesh key={x} position={[x, 0.75, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 1.5, 16]} />
          <meshStandardMaterial {...PRATA} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.26, 0.07, 14, 28, Math.PI]} />
        <meshStandardMaterial {...PRATA} />
      </mesh>
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
        <meshStandardMaterial {...PRATA} />
      </mesh>
      <mesh position={[0, -1.5, 0]}>
        <sphereGeometry args={[0.13, 20, 14]} />
        <meshStandardMaterial color="#6b3d22" metalness={0.1} roughness={0.45} />
      </mesh>
    </group>
  );
}
