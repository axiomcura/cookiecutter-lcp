# Glossário

| Termo (em inglês) | Significado |
|---|---|
| **Agregação** (aggregation) | resumir as células de um poço em uma linha |
| **Assinatura fenotípica** (fingerprint) | resumo de quais grupos de características mudaram |
| **Ativa** (active) | condição cujos poços réplicas diferem dos controles negativos (q abaixo de 0.05) |
| **Campo** (site) | um campo de visão dentro de um poço |
| **Característica** (feature) | uma coluna de medida |
| **Checkpoint** | tabela intermediária salva em disco, para não precisar ser calculada de novo |
| **Compartimento** (compartment) | parte da célula que é medida: núcleo, citoplasma... |
| **Condição** (condition) | um tratamento em uma dose |
| **Controle negativo / positivo** (negcon / poscon) | referência sem efeito esperado / com efeito conhecido |
| **Correlação** (correlation) | semelhança entre dois padrões, de −1 a 1 |
| **Efeito de lote** (batch effect) | diferenças causadas pela placa, pelo dia ou pelo equipamento, e não pelo tratamento |
| **Fator de confusão** (confounder) | outra coisa que poderia explicar o efeito, como o número de células |
| **Fenótipo** (phenotype) | estado observável de uma célula |
| **Laranja de acridina** (acridine orange, AO) | corante para células vivas que emite verde ligado a ácidos nucleicos e vermelho quando concentrado em compartimentos ácidos |
| **MAD** | desvio absoluto mediano: uma medida robusta de dispersão |
| **Mapa de placa** (platemap) | tabela com o conteúdo de cada poço |
| **marimo** | o programa de notebooks usado pelo pipeline |
| **Mecanismo de ação** (MoA) | como um composto produz seu efeito |
| **Normalização** (normalization) | expressar os valores em relação aos controles negativos da mesma placa |
| **Parquet** | formato compacto de arquivo de tabela |
| **Perfil** (profile) | todas as características de um poço (ou célula) |
| **Perturbação** (perturbation) | qualquer intervenção nas células: fármaco, nanopartícula, alteração genética |
| **Proveniência** (provenance) | o registro de como um resultado foi gerado: entradas, configurações, programas |
| **Pseudotratamento** (pseudo-treatment) | poços de controle negativo renomeados como tratamento, para conferir que o teste não encontra efeito no ruído |
| **Réplica** (replicate) | outro poço (ou placa) com a mesma condição |
| **Segmentação** (segmentation) | encontrar o contorno de cada objeto em uma imagem |
| **Taxa de falsas descobertas** (false discovery rate, FDR) | proporção esperada de "descobertas" erradas; corrigi-la é importante quando se testam muitos tratamentos |
| **Valor q** (q-value) | valor p corrigido pela taxa de falsas descobertas |
