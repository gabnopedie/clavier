const OURO = { color: "#c9a55c", metalness: 0.85, roughness: 0.28 };

const CABECAS = [
  [-0.55, -0.85],
  [0.55, -0.5],
];

export function Colcheias() {
  const [primeira, segunda] = CABECAS.map(([x, y]) => [x + 0.33, y + 1.75]);
  const comprimento = Math.hypot(segunda[0] - primeira[0], segunda[1] - primeira[1]);
  const inclinacao = Math.atan2(segunda[1] - primeira[1], segunda[0] - primeira[0]);

  return (
    <group position={[0, -0.25, 0]}>
      {CABECAS.map(([x, y]) => (
        <group key={x}>
          <mesh position={[x, y, 0]} rotation={[0, 0, 0.45]} scale={[0.42, 0.29, 0.26]}>
            <sphereGeometry args={[1, 32, 20]} />
            <meshStandardMaterial {...OURO} />
          </mesh>
          <mesh position={[x + 0.36, y + 0.9, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 1.8, 12]} />
            <meshStandardMaterial {...OURO} />
          </mesh>
        </group>
      ))}
      <mesh position={[(primeira[0] + segunda[0]) / 2 + 0.03, (primeira[1] + segunda[1]) / 2 - 0.08, 0]} rotation={[0, 0, inclinacao]}>
        <boxGeometry args={[comprimento + 0.09, 0.2, 0.12]} />
        <meshStandardMaterial {...OURO} />
      </mesh>
    </group>
  );
}
