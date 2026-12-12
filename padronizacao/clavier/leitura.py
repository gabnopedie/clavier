import sys

from music21 import converter

MAOS = ["mão direita", "mão esquerda"]


def ler_maos(caminho):
    partitura = converter.parse(caminho)
    maos = {}
    for i, pauta in enumerate(partitura.parts):
        nome = MAOS[i] if i < len(MAOS) else f"pauta {i + 1}"
        eventos = []
        for elemento in pauta.recurse().notes:
            alturas = [p.nameWithOctave for p in elemento.pitches]
            eventos.append((elemento.measureNumber, alturas))
        maos[nome] = eventos
    return maos


def main():
    if len(sys.argv) < 2:
        print("uso: python -m clavier.leitura <arquivo.musicxml>")
        sys.exit(1)

    for mao, eventos in ler_maos(sys.argv[1]).items():
        print(f"{mao}: {len(eventos)} eventos")
        for compasso, alturas in eventos:
            print(f"  c.{compasso}: {' '.join(alturas)}")


if __name__ == "__main__":
    main()
