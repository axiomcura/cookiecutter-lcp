# Primeiros passos

Você precisa do [pixi](https://pixi.sh) (instala todos os programas) e do [pipx](https://pipx.pypa.io) (executa o cookiecutter uma vez). Para a análise de imagens, também precisa do [CellProfiler](https://cellprofiler.org).

## 1. Crie seu projeto

```bash
pipx run cookiecutter gh:labnanocell/cookiecutter-lcp
```

Responda às perguntas (modalidade, identificação do projeto, linhagem celular, perturbação). As respostas servem apenas para dar nome ao projeto. Depois, entre na pasta criada.

## 2. Instale os programas

```bash
pixi install
pixi run install-browser
pixi run check
```

`install-browser` instala o navegador usado para salvar relatórios em PDF. `check` confirma que as bibliotecas são importadas sem erro.

## 3. Crie um experimento

Dê a cada experimento um nome no formato `AAAA_MM_DD_Celula_Perturbacao_Tempo`, sem acentos.

```bash
pixi run new-experiment 2026_08_14_Huh7_NPPS_24h
```

O comando copia os notebooks para `workspace/analysis/<experiment>/analysis/` e cria as pastas. Ele não sobrescreve uma análise existente.

## 4. Adicione seus arquivos

| Coloque | Aqui |
|---|---|
| Saída do CellProfiler (arquivos SQLite ou CSV) | `workspace/backend/<experiment>/` |
| `barcode_platemap.csv` | `workspace/metadata/<experiment>/` |
| Arquivos com o desenho das placas | `workspace/metadata/<experiment>/platemap/` |

Os formatos estão em [Prepare seus dados](prepare-data.md).

## 5. Execute os notebooks

Abra um notebook no navegador:

```bash
pixi run marimo edit workspace/analysis/<experiment>/analysis/00_convert_to_parquet.py
```

Depois siga esta ordem: `00` → `01` → `04` → `02` → `03` → `05` → `06` → `07`.

Um notebook é uma página com controles no alto (experimento, limiares). Quando você muda um controle, os resultados abaixo são atualizados.

> **Olhe as figuras.** É possível executar um notebook sem o navegador (`pixi run python <arquivo>`), mas o perfilamento, as assinaturas e a análise de célula única precisam de uma pessoa para avaliar os gráficos.

## Executar um notebook novamente

A opção **Overwrite existing outputs** (sobrescrever resultados existentes) vem desligada.

| Se o novo resultado for diferente do salvo | O que acontece |
|---|---|
| em uma tabela ou um modelo | o notebook para e informa o nome do arquivo |
| em uma figura | a nova figura é salva; a antiga vai para a pasta `previous/` |
| no arquivo de proveniência (registro de como o resultado foi gerado) | o arquivo antigo é mantido, sem comparação |

Ligue a opção para substituir resultados antigos. Algumas figuras, como os mapas de placa da etapa 3, são sempre gravadas de novo.

> Depois de cada execução do `02`, execute o `03` novamente. Os notebooks `05` a `07` precisam de resultados do `03` que correspondam aos perfis atuais.

## Salvar um registro

Todo notebook do pipeline termina com o botão **Save report (HTML + PDF)**. Ele salva o que está na tela em `workspace/analysis/<experiment>/reports/`, sem executar nada de novo.

## No Windows

No momento, os testes automáticos do projeto não são executados no Windows.

- A conversão funciona: a etapa 1 usa outro mecanismo (DuckDB) e produz a mesma tabela.
- A correção de lote com **Harmony** não tem pacote pronto para Windows. Instale o Visual Studio Build Tools com a carga de trabalho de C++ e o ClangCL e execute `scripts\install_windows.bat`. Se não precisar do Harmony, retire-o dos espaços de modelagem na etapa 6.
