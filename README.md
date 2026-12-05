# Projecto 01 — Qualidade e Tratamento de Dados de Transacções Bancárias (Monevo)

Solução de diagnóstico, limpeza, validação, normalização, enriquecimento e monitorização de qualidade de dados de transacções bancárias e comerciantes, acompanhada de um dashboard executivo interactivo estilo **Power BI** para visualização web e portfólio.

---

## 1. Contexto

A **Monevo** é uma fintech especializada em pagamentos digitais e serviços de conta digital, com cerca de **380.000 utilizadores activos** e um volume mensal de **2,4 milhões de transacções**. O crescimento rápido da operação trouxe desafios relevantes à fiabilidade dos dados exportados do sistema de *core banking* (fornecido por entidade externa), que chegam em formato bruto sem validação ou padronização suficientes.

Entre os principais problemas identificados estão montantes inválidos ou com sinal trocado, categorias ausentes ou inconsistentes, datas em formatos mistos, identificadores bancários (IBAN) mascarados ou inválidos, países em falta ou inválidos e comerciantes sem correspondência.

---

## 2. Desafio de Negócio

A equipa de Produto pretende lançar uma funcionalidade de **análise de despesas** para permitir que os utilizadores acompanhem os seus hábitos de consumo por categoria. Dados brutos sem normalização comprometem a precisão da classificação automática e podem degradar a experiência do cliente.

---

## 3. Proposta de Solução

Foi desenhado um pipeline de qualidade de dados com separação estrita entre camadas brutas (*staging*), tabelas de trabalho, registo de **quarentena** (preservando dados originais e rastreabilidade) e indicadores de qualidade e desempenho:

1. **Diagnóstico e preservação:** manutenção das consultas de origem (`stg_transacoes_raw` e `stg_merchants_raw`) intactas para auditoria e rastreabilidade.
2. **Padronização e limpeza (Power Query):** normalização de datas (`AAAA-MM-DD` / região `pt-PT`), uniformização de tipos de operação e categorias, validação de montantes, IBAN, país e moeda/câmbio.
3. **Enriquecimento:** junção com `dim_merchants` (`merchant_id`) para trazer atributos como nome, MCC, risco e estado activo, além da tabela `dim_calendario`.
4. **Quarentena e indicadores:** encaminhamento de registos com falhas críticas para quarentena com motivo principal, acompanhado de medidas **DAX** de qualidade e métricas financeiras e de um dashboard web responsivo estilo **Power BI**.

---

## 4. Dicionário de Dados

### 4.1 `transacoes_raw.csv`

| Campo | Tipo | Descrição | Anomalias / Regra de Qualidade |
| :--- | :--- | :--- | :--- |
| `transacao_id` | Texto | Identificador único da transacção no *core banking* | Chave primária; verificar duplicados e nulos |
| `data_valor` | Texto → Data | Data de valor da transacção | Formatos misturados; unificar para `AAAA-MM-DD` (KPI: `% datas inválidas`) |
| `valor` | Decimal | Montante da transacção na moeda original | Zeros, negativos (erros de sinal) ou `< 0` → *flag* + quarentena |
| `tipo_transacao` | Texto | Tipo de operação (ex.: débito, crédito, transferência) | Capitalização mista; normalizar para lista controlada |
| `iban` | Texto | IBAN da conta associada à transacção | Mascarado ou inválido; validar comprimento/formato → *flag* |
| `categoria_raw` | Texto | Categoria atribuída pelo *core banking* | `"?"`, `"N/A"` ou vazio/nulo; normalizar ou enriquecer |
| `descricao` | Texto | Descrição livre da transacção | Base para categorização por regras/palavras-chave ou ML |
| `moeda_orig` | Texto (ISO 4217) | Moeda original da transacção | Validar moeda e aplicar conversão quando aplicável |
| `taxa_cambio` | Decimal | Taxa de conversão da moeda original | Validar nulos e valores `<= 0` antes de converter |
| `pais` | Texto (ISO 3166) | País da transacção | `"XX"`, vazio ou nulo é inválido; derivar/validar |
| `merchant_id` | Texto | Referência ao comerciante (`merchants_raw`) | Sem correspondência → afecta taxa de *match* com *merchants* |

### 4.2 `merchants_raw.csv` (5.000 linhas)

| Campo | Tipo | Descrição | Anomalias / Regra de Qualidade |
| :--- | :--- | :--- | :--- |
| `merchant_id` | Texto | Identificador único do comerciante | Chave primária e de junção com transacções |
| `nome_merchant` | Texto | Nome do comerciante | Nulo em ~5% dos registos |
| `mcc` | Inteiro (4 dígitos) | *Merchant Category Code* | Validar intervalo `1000–9999`; usado no enriquecimento |
| `pais` | Texto (ISO 3166) | País do comerciante | Normalizar designações e códigos |

### 4.3 Campos Derivados e Camada Analítica

| Campo / Elemento | Tipo | Função | Camada / Etapa |
| :--- | :--- | :--- | :--- |
| `data_valor_limpa` / `data_processamento_limpa` | Data | Datas normalizadas sem perda da coluna original | Power Query |
| `flag_valor_invalido` / `estado_valor` | Booleano / Texto | Sinaliza valores `<= 0` e classifica `Válido` ou `Quarentena` | Power Query |
| `flag_iban_mascarado` / `comprimento_iban_origem` / `flag_iban_tamanho_invalido` / `flag_iban_invalido` | Booleano / Inteiro | Valida máscara (`X`), comprimento e regras básicas do IBAN | Power Query |
| `flag_merchant_correspondente` | Booleano | Indica correspondência válida com *merchant* (`MCC >= 1000`) | Power Query |
| `tipo_normalizado` / `categoria_normalizada` | Texto | Padroniza capitalização, espaços e valores em falta | Power Query |
| `flag_pais_xx` / `flag_pais_em_falta` / `flag_pais_invalido` | Booleano | Detecta país `"XX"`, vazio ou inválido | Power Query |
| `flag_moeda_em_falta` / `flag_taxa_invalida` / `flag_moeda_invalida` / `estado_conversao` / `motivo_conversao` / `valor_eur` | Diversos | Controla elegibilidade e cálculo de conversão cambial | Power Query |
| `estado_quarentena` / `motivo_quarentena_principal` | Texto | Consolida decisão de quarentena e regista o motivo principal | Power Query |
| `fact_transacoes_validas` / `quarentena_transacoes` / `dim_merchants` / `dim_calendario` / `_Medidas` | Modelo & DAX | Tabelas analíticas, relações (`*:1` / `1:*`) e medidas DAX | Modelo Power BI |

---

## 5. Estrutura do Repositório

```text
├── index.html   # Interface do dashboard interactivo estilo Power BI e filtros (Ano, Categoria, Canal)
├── style.css    # Estilização executiva (#113b66 / #e6ecf2) e layout responsivo em tela cheia
├── app.js       # Dados, filtragem cruzada e renderização dos gráficos (Chart.js)
└── README.md    # Documentação do projecto
