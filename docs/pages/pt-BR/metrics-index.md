# Métricas e verificações

Use o navegador ou a caixa de busca (Ctrl ou ⌘ + K) para encontrar um nome.

## Verificações de sanidade

| ID | Pergunta | Etapa |
|---|---|---|
| SC-01 | Cada placa tem dados? | [3](samples.md#verificações-de-estrutura) |
| SC-02 | Mesmas medidas em todas as placas? | [3](samples.md#verificações-de-estrutura) |
| SC-03 | Informação de placa e poço completa? | [3](samples.md#verificações-de-estrutura) |
| SC-04 | Células suficientes por poço? | [3](samples.md#verificações-de-estrutura) |
| SC-05 | Mapas de placa com a contagem de células | [3](samples.md#como-ler-o-mapa-de-contagem-de-células) |
| SC-06 | Toda célula tem um tratamento? | [4](profiles.md#1-adicionar-os-nomes-dos-tratamentos) |
| SC-07 | Um perfil por poço? | [4](profiles.md#2-um-perfil-por-poço) |
| SC-07b | Características sem dispersão nos controles removidas | [4](profiles.md#3-limpeza) |
| SC-08 | Restou estrutura por placa após a normalização? | [4](profiles.md#5-conferir-placas-e-réplicas) |
| SC-09 | As réplicas concordam? | [4](profiles.md#5-conferir-placas-e-réplicas) |
| SC-09b | Valores absurdamente grandes removidos | [4](profiles.md#4-normalização) |
| SC-10 | Restaram características suficientes? | [4](profiles.md#6-selecionar-características) |
| SC-11 | Os poços se agrupam por placa? | [6](phenotypes.md#mapas) |
| SC-12 | A separação se mantém em uma placa nova? | [6](phenotypes.md#é-possível-distinguir-os-tratamentos) |
| SC-13 | Quão compactos são os clusters? | [6](phenotypes.md#clusters) |
| SC-14 | Células por poço, por tratamento | [8](single-cell.md#verificações) |
| SC-15 | Características com valores ausentes | [8](single-cell.md#verificações) |
| SC-16 | Células incomuns dentro dos poços | [8](single-cell.md#verificações) |
| SC-17 | Concordância entre classificador e LDA | [8](single-cell.md#verificações) |
| SC-18 | Perfis prontos para as métricas de qualidade? | [5](quality.md#sc-18--os-perfis-estão-prontos) |
| SC-19 | Os controles se comportam bem em cada placa? | [5](quality.md#sc-19--controles-se-comportam-bem-por-placa) |
| SC-20 | As condições ativas se reproduzem entre placas? | [5](quality.md#sc-20--condições-ativas-se-reproduzem-entre-placas) |
| SC-21 | O efeito aumenta com a dose? | [5](quality.md#sc-21--o-efeito-aumenta-com-a-dose) |
| SC-22 | Um fenótipo é detectável, e apenas um real? | [5](quality.md#sc-22--é-possível-detectar-um-fenótipo) |

A decisão também mostra o [PR-25%](quality.md#pr-25--tratamentos-suficientes-se-replicam). Apenas SC-18 e SC-22 são críticas.

## Métricas

| Métrica | Em uma linha | Explicada em |
|---|---|---|
| Desfoque, saturação | a imagem é utilizável? | [Controle de qualidade](data-qc.md#desfoque) |
| Escores z de segmentação | o contorno da célula é plausível? | [Controle de qualidade](data-qc.md#erros-de-segmentação) |
| Grupos por conteúdo de DNA | posição no ciclo celular | [Controle de qualidade](data-qc.md#conteúdo-de-dna) |
| Razão de reprovação | o controle de qualidade remove biologia? | [Controle de qualidade](data-qc.md#o-controle-de-qualidade-está-removendo-biologia) |
| Células por poço | densidade e toxicidade | [Amostras](samples.md#como-ler-o-mapa-de-contagem-de-células) |
| Valor normalizado por MAD | distância dos controles | [Perfis](profiles.md#4-normalização) |
| Correlação entre réplicas, CV | concordância entre réplicas | [Perfis](profiles.md#5-conferir-placas-e-réplicas) |
| Percent Replicating | proporção de tratamentos reprodutíveis | [Qualidade](quality.md#percent-replicating-pr) |
| Percent Matching | o vizinho mais próximo é uma réplica | [Qualidade](quality.md#percent-matching-pm) |
| mAP de consistência e de atividade | ordenação das réplicas | [Qualidade](quality.md#precisão-média-map) |
| Valor q, ativa ou inativa | a condição difere dos controles? | [Qualidade](quality.md#quais-condições-são-ativas) |
| ρ de Spearman entre efeito e dose | o efeito aumenta com a dose? | [Qualidade](quality.md#sc-21--o-efeito-aumenta-com-a-dose) |
| Tamanho de efeito (RMS) | magnitude geral da mudança | [Qualidade](quality.md#tamanho-de-efeito-ao-lado-da-atividade) |
| Silhueta, PERMANOVA, PERMDISP | separação e dispersão dos grupos | [Perfilamento](phenotypes.md#efeito-de-placa-em-números) |
| Acurácia, acurácia balanceada e F1 da LDA | predição em placas deixadas de fora | [Perfilamento](phenotypes.md#é-possível-distinguir-os-tratamentos) |
| Pearson, cosseno, Spearman, euclidiana, Mahalanobis | similaridade entre poços | [Perfilamento](phenotypes.md#matrizes-de-similaridade-avançado-desligado-por-padrão) |
| Calinski-Harabasz, Davies-Bouldin, Rand ajustado | qualidade dos clusters | [Perfilamento](phenotypes.md#diagnóstico-de-clusters-avançado-desligado-por-padrão) |
| d de Cohen e seus resumos | efeito em cada medida | [Assinaturas](fingerprints.md#d-de-cohen) |
| Precisão, sensibilidade, F1, SHAP | classificador de células | [Célula única](single-cell.md#quais-características-identificam-um-tratamento) |
| Foco, SNR, fração de zeros | qualidade da imagem bruta | [Opcionais](extras.md#qualidade-de-imagem) |
| Correlação com a contagem de células | a densidade é um fator de confusão? | [Opcionais](extras.md#contagem-de-células-como-fator-de-confusão) |
| Escore de recuperação, distância ortogonal, AUC | posição entre dois estados | [Opcionais](extras.md#eixo-de-recuperação) |
