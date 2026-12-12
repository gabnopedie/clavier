# Clavier

Classificação de dificuldade de partituras para piano a partir de arquivos MusicXML.

Este repositório reúne o código do **Trabalho de Conclusão de Curso (TCC)** da graduação de **Bacharelado em Sistemas de Informação da UFCI-RJ**. O foco inicial é o repertório para teclado de J. S. Bach.

## Sobre o projeto

O Clavier lê partituras no formato MusicXML, separa as notas de cada mão e, a partir disso, busca estimar o nível de dificuldade da peça para quem está estudando piano.

## Como rodar

```
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m clavier.leitura partituras/exemplo.musicxml
```

## Status

Em desenvolvimento.
