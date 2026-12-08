# Notebooks opcionais

Ficam em `workspace/analysis/<experiment>/analysis/extras/`. Use-os apenas quando a pergunta de cada um se aplicar.

## Qualidade de imagem

**Notebook:** `image_quality.py` · execute antes da etapa 3, quando você tiver as imagens brutas e quiser limites de relação sinal-ruído.

| Medida | Significado | Marcada por padrão quando |
|---|---|---|
| `focus_score` | variância do laplaciano: quantidade de detalhe nítido | abaixo do percentil 1 |
| `saturated_fraction` | proporção de pixels no máximo de 16 bits | acima do percentil 99 |
| `zero_fraction` | proporção de pixels pretos | acima do percentil 99 |
| `snr` | (média do sinal − média do fundo) / desvio padrão do fundo; fundo = 20% mais escuros dos pixels | abaixo do percentil 1 |

Também registra média, mediana, desvio padrão, mínimo, máximo e percentis de intensidade, níveis de fundo e de sinal e assimetria do histograma, resumidos por poço e canal.

> **Limites por percentil sempre marcam cerca de 1% das imagens**, mesmo em uma placa perfeita. Olhe as miniaturas e defina você os limites.

Os campos listados no `excluded_sites.csv` deste notebook são removidos na etapa 3.

## Contagem de células como fator de confusão

**Notebook:** `cell_count_confounder_qc.py` · execute apenas se a etapa 6 sugerir que o número de células determina os seus perfis.

Ele correlaciona os 10 primeiros componentes da PCA com `log10(contagem de células)`, em todos os poços e somente nos controles negativos.

| Resultado | Quando (correlação absoluta de 0.4 ou mais) | Significado |
|---|---|---|
| confusão técnica sustentada | dentro dos controles negativos | a correção pode ser justificada |
| biológica ou inconclusiva | só no conjunto de todos os poços | provavelmente toxicidade ou crescimento: **não remova** |
| sem evidência forte | em nenhum | mantenha os perfis originais |

Você então escolhe: manter, excluir poços com poucas células, remover por regressão a tendência da contagem ajustada nos controles, ou as duas coisas. Nada acontece até você clicar em **Apply the decision** (aplicar a decisão).

A correção é salva como uma **cópia** em `cell_count_qc/`, dentro da pasta de perfis, e passa a ser a versão ativa, lida pela etapa 5, pelas etapas 6 a 8 e pelo notebook de recuperação. Escolher **Keep** (manter) volta ao original.

- Depois de decidir, execute a etapa 5 novamente e, em seguida, as etapas 6 a 8, com **Overwrite existing outputs** ligado.
- Se você executar a etapa 4 de novo, a cópia fica desatualizada e os notebooks param até você decidir outra vez.
- A regressão corrige apenas os perfis de **poços**, não os de células.

## Eixo de recuperação

**Notebook:** `recovery_axis_analysis.py` · somente para desenhos com dois estados de referência, por exemplo *dormente* e *proliferativo*.

> **Em palavras simples:** traçar uma linha da célula dormente média até a célula proliferativa média e ver em que ponto dessa linha está cada célula tratada.

| Medida | Significado |
|---|---|
| **Escore de recuperação** | posição ao longo da linha: 0 = estado inicial, 1 = proliferativo; pode ficar abaixo de 0 ou acima de 1 |
| **Distância ortogonal** | distância para fora da linha: uma mudança que não é recuperação |
| Distância ao estado inicial / ao proliferativo | distâncias em linha reta até cada referência |
| Fração mais próxima do proliferativo | proporção de células mais perto da referência proliferativa |
| **Probabilidade proliferativa** | de uma regressão logística treinada nas duas referências |
| Acurácia balanceada, ROC AUC, PR AUC (precisão-sensibilidade) | quão bem esse classificador separa poços deixados de fora; 1 = perfeito |
| Pesos das características | quais medidas compõem a linha |

Tratamentos com um único poço ficam de fora do modelo estatístico.

Por poço, o notebook informa mediana, média, percentis 10 e 90 e intervalo interquartil do escore. As estatísticas usam **poços**, não células, com um modelo linear que considera a placa.

| Escore | Distância ortogonal | Leitura |
|---|---|---|
| perto de 0 | baixa | como no estado inicial |
| entre 0 e 1 | baixa | recuperação parcial |
| perto de 1 | baixa | recuperada |
| qualquer | alta | um fenótipo diferente |
