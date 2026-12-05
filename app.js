const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const PALETA_PBI = ["#113b66", "#1f5c99", "#3981c7", "#78b3eb", "#bddcf8"];

const DADOS_TRANSACOES = {
  TODOS: {
    vol: 79051077,
    trat: 1000,
    quar: 1000,
    tick: 79051,
    m_vol: [3739071, 2761563, 8495424, 8541785, 4718854, 8551074, 3617691, 11732511, 4382371, 8881474, 6789181, 6840078],
    m_qtd: [65, 65, 79, 97, 86, 89, 89, 86, 69, 97, 92, 86],
    donut: [["ATM", 300], ["Balcão", 149], ["POS", 142], ["Online", 141], ["App", 140]],
    top5_quar: [
      ["Merchant s/ match", 728],
      ["País inválido", 78],
      ["Categoria falta", 75],
      ["Moeda/taxa inv.", 45],
      ["IBAN inválido", 44]
    ],
    top5_cat: [
      ["Transportes", 12208910],
      ["Outros", 10508015],
      ["Saúde", 9182537],
      ["Combustível", 7417214],
      ["Supermercado", 6933563]
    ],
    top5_pais: [
      ["Moçambique (MZ)", 44477524],
      ["Tanzânia (TZ)", 15402408],
      ["Estados Unidos (US)", 8008791],
      ["Portugal (PT)", 6861246],
      ["África do Sul (ZA)", 4301108]
    ]
  },
  "2022": {
    vol: 27517980,
    trat: 338,
    quar: 316,
    tick: 81414,
    m_vol: [937944, 982989, 1094828, 5580736, 1206793, 1183490, 1638854, 7192283, 1287671, 1404809, 3281810, 1725773],
    m_qtd: [22, 24, 22, 32, 29, 27, 32, 23, 25, 32, 43, 27],
    donut: [["ATM", 90], ["Online", 65], ["POS", 53], ["App", 45], ["Balcão", 42]],
    top5_quar: [
      ["Merchant s/ match", 227],
      ["País inválido", 22],
      ["Categoria falta", 22],
      ["IBAN inválido", 16],
      ["Moeda/taxa inv.", 15]
    ],
    top5_cat: [
      ["Transportes", 7975212],
      ["Combustível", 4679451],
      ["Habitação", 1950025],
      ["Saúde", 1914318],
      ["Outros", 1702491]
    ],
    top5_pais: [
      ["Moçambique (MZ)", 15110179],
      ["Tanzânia (TZ)", 6920354],
      ["África do Sul (ZA)", 2132697],
      ["Portugal (PT)", 1935325],
      ["Estados Unidos (US)", 1419425]
    ]
  },
  "2023": {
    vol: 23335676,
    trat: 345,
    quar: 349,
    tick: 67640,
    m_vol: [628656, 656691, 3842461, 2273411, 2160396, 2776984, 1039094, 1904259, 2369913, 2574642, 1162154, 1947015],
    m_qtd: [16, 18, 30, 31, 32, 32, 29, 38, 26, 40, 22, 31],
    donut: [["ATM", 100], ["Balcão", 58], ["POS", 52], ["App", 47], ["Online", 41]],
    top5_quar: [
      ["Merchant s/ match", 249],
      ["País inválido", 34],
      ["Categoria falta", 26],
      ["IBAN inválido", 17],
      ["Moeda/taxa inv.", 15]
    ],
    top5_cat: [
      ["Outros", 5557216],
      ["Restauração", 3369254],
      ["Supermercado", 2912028],
      ["Combustível", 1944971],
      ["Transportes", 1884407]
    ],
    top5_pais: [
      ["Moçambique (MZ)", 12208231],
      ["Estados Unidos (US)", 4842558],
      ["Tanzânia (TZ)", 2899043],
      ["Portugal (PT)", 1981896],
      ["África do Sul (ZA)", 1403948]
    ]
  },
  "2024": {
    vol: 28197421,
    trat: 317,
    quar: 335,
    tick: 88951,
    m_vol: [2172471, 1121883, 3558135, 687638, 1351665, 4590600, 939743, 2635969, 724787, 4902023, 2345217, 3167290],
    m_qtd: [27, 23, 27, 34, 25, 30, 28, 25, 18, 25, 27, 28],
    donut: [["ATM", 110], ["Balcão", 49], ["App", 48], ["POS", 37], ["Online", 35]],
    top5_quar: [
      ["Merchant s/ match", 252],
      ["Categoria falta", 27],
      ["País inválido", 22],
      ["Moeda/taxa inv.", 15],
      ["IBAN inválido", 11]
    ],
    top5_cat: [
      ["Saúde", 6125084],
      ["Outros", 3248308],
      ["Supermercado", 3146220],
      ["Habitação", 2979802],
      ["Educação", 2620772]
    ],
    top5_pais: [
      ["Moçambique (MZ)", 17159114],
      ["Tanzânia (TZ)", 5583011],
      ["Portugal (PT)", 2944025],
      ["Estados Unidos (US)", 1746808],
      ["África do Sul (ZA)", 764463]
    ]
  }
};

let estado = {
  ano: "TODOS",
  mesIdx: null,
  canal: null,
  cat: null,
  quar: null
};

let charts = {};

function fmtCompacto(valor) {
  const n = Number(valor || 0);
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".", ",") + "M";
  if (n >= 1000) return (n / 1000).toFixed(0) + "K";
  return Math.round(n).toLocaleString("pt-PT");
}

function fmtInteiro(valor) {
  return Math.round(Number(valor || 0)).toLocaleString("pt-PT");
}

const etiquetasPBIPlugin = {
  id: "etiquetasPBI",
  afterDatasetsDraw: function(chart) {
    const tipo = chart.config.type;
    if (tipo === "doughnut") return;

    const ctx = chart.ctx;
    const isHorizontal = chart.config.options.indexAxis === "y";
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];

    ctx.save();
    ctx.font = "700 10px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#111827";

    meta.data.forEach(function(elemento, index) {
      const bruto = Number(dataset.data[index] || 0);
      const rotulo = tipo === "line" ? fmtInteiro(bruto) : fmtCompacto(bruto);

      if (isHorizontal) {
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(rotulo, elemento.x + 6, elemento.y);
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(rotulo, elemento.x, elemento.y - 4);
      }
    });

    ctx.restore();
  }
};

function mudarAno() {
  const el = document.getElementById("anoSelect");
  estado.ano = el ? el.value : "TODOS";
  estado.mesIdx = null;
  renderDashboard();
}

function mudarSelectFiltro(chave, valor) {
  estado[chave] = valor ? valor : null;
  renderDashboard();
}

function alternarFiltro(chave, valor) {
  estado[chave] = estado[chave] === valor ? null : valor;
  sincronizarSelects();
  renderDashboard();
}

function sincronizarSelects() {
  const anoEl = document.getElementById("anoSelect");
  const catEl = document.getElementById("catSelect");
  const canalEl = document.getElementById("canalSelect");
  if (anoEl) anoEl.value = estado.ano;
  if (catEl) catEl.value = estado.cat || "";
  if (canalEl) canalEl.value = estado.canal || "";
}

function destruirGrafico(nome) {
  if (charts[nome]) {
    charts[nome].destroy();
    charts[nome] = null;
  }
}

function anexarCliqueCanvas(canvas, chartInstancia, labels, chave, modo) {
  canvas.onclick = function(evt) {
    const els = chartInstancia.getElementsAtEventForMode(
      evt,
      modo === "doughnut" ? "nearest" : "index",
      { intersect: true },
      true
    );
    if (els && els.length > 0) {
      const idx = els[0].index;
      const val = chave === "mesIdx" ? idx : labels[idx];
      alternarFiltro(chave, val);
    }
  };
}

function renderTabelaPaises(listaPaises, fator) {
  const tbody = document.getElementById("paisTableBody");
  const escalados = listaPaises.map(function(item) {
    return [item[0], Math.round(item[1] * fator)];
  });
  const maxVal = Math.max.apply(null, escalados.map(function(x) { return x[1]; }).concat([1]));

  tbody.innerHTML = escalados.map(function(item) {
    const pctLargura = Math.max(34, Math.round((item[1] / maxVal) * 100));
    return "<tr>" +
      "<td>" + item[0] + "</td>" +
      "<td class='bar-td'><div class='pbi-data-bar' style='width:" + pctLargura + "%'>" + fmtCompacto(item[1]) + "</div></td>" +
      "</tr>";
  }).join("");
}

function renderLegendaDonut(itens) {
  const ul = document.getElementById("canalLegend");
  const total = itens.reduce(function(s, x) { return s + x[1]; }, 0) || 1;

  ul.innerHTML = itens.map(function(item, idx) {
    const pct = ((item[1] / total) * 100).toFixed(1) + "%";
    const cor = PALETA_PBI[idx % PALETA_PBI.length];
    const ativo = estado.canal === item[0];
    const opacidade = (!estado.canal || ativo) ? "1" : "0.4";
    const destaque = ativo ? "background: #e6eff8; outline: 1px solid #113b66;" : "";
    return "<li style='opacity:" + opacidade + ";" + destaque + "' onclick=\"alternarFiltro('canal','" + item[0] + "')\">" +
      "<span class='legend-left'><span class='legend-dot' style='background:" + cor + "'></span>" + item[0] + "</span>" +
      "<span class='legend-pct'>" + pct + "</span>" +
      "</li>";
  }).join("");
}

function renderDashboard() {
  const d = DADOS_TRANSACOES[estado.ano] || DADOS_TRANSACOES.TODOS;

  let fator = 1;
  if (estado.mesIdx !== null) {
    const somaMes = d.m_vol.reduce(function(a, b) { return a + b; }, 0) || 1;
    fator = fator * (d.m_vol[estado.mesIdx] / somaMes);
  }
  if (estado.canal) {
    const item = d.donut.find(function(x) { return x[0] === estado.canal; });
    const somaCan = d.donut.reduce(function(s, x) { return s + x[1]; }, 0) || 1;
    if (item) fator = fator * (item[1] / somaCan);
  }
  if (estado.cat) {
    const item = d.top5_cat.find(function(x) { return x[0] === estado.cat; });
    if (item) fator = fator * (item[1] / (d.vol || 1));
  }

  const volAtual = Math.round(d.vol * fator);
  const tratAtual = Math.round(d.trat * fator);
  const tickAtual = tratAtual > 0 ? Math.round(volAtual / tratAtual) : 0;
  const quarAtual = estado.quar
    ? Math.round((d.top5_quar.find(function(x) { return x[0] === estado.quar; }) || [0, d.quar])[1])
    : d.quar;

  document.getElementById("kpiVolume").textContent = fmtCompacto(volAtual);
  document.getElementById("kpiTratadas").textContent = fmtInteiro(tratAtual);
  document.getElementById("kpiQuarentena").textContent = fmtInteiro(quarAtual);
  document.getElementById("kpiTicket").textContent = fmtCompacto(tickAtual);

  const eixosPBI = {
    x: {
      ticks: { color: "#111827", font: { size: 10, weight: "600" } },
      grid: { display: false },
      border: { display: false }
    },
    y: {
      grace: "20%",
      ticks: { display: false },
      grid: { display: false },
      border: { display: false }
    }
  };

  // 1. Volume Mensal
  destruirGrafico("volMensal");
  const cVol = document.getElementById("chartVolMensal");
  const mVolData = d.m_vol.map(function(v) {
    return Math.round(v * ((estado.canal || estado.cat) ? fator : 1));
  });
  charts.volMensal = new Chart(cVol, {
    type: "bar",
    data: {
      labels: MESES,
      datasets: [{
        data: mVolData,
        backgroundColor: MESES.map(function(_, idx) {
          return (estado.mesIdx === null || estado.mesIdx === idx) ? "#113b66" : "#cbd5e1";
        }),
        borderRadius: 2,
        barPercentage: 0.62
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: true } },
      scales: eixosPBI
    },
    plugins: [etiquetasPBIPlugin]
  });
  anexarCliqueCanvas(cVol, charts.volMensal, MESES, "mesIdx", "bar");

  // 2. Quantidade Mensal
  destruirGrafico("qtdMensal");
  const cQtd = document.getElementById("chartQtdMensal");
  const mQtdData = d.m_qtd.map(function(q) {
    return Math.max(1, Math.round(q * ((estado.canal || estado.cat) ? fator : 1)));
  });
  charts.qtdMensal = new Chart(cQtd, {
    type: "line",
    data: {
      labels: MESES,
      datasets: [{
        data: mQtdData,
        borderColor: "#113b66",
        backgroundColor: "#113b66",
        borderWidth: 2.2,
        pointRadius: MESES.map(function(_, idx) { return estado.mesIdx === idx ? 5 : 3; }),
        tension: 0.2,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: true } },
      scales: eixosPBI
    },
    plugins: [etiquetasPBIPlugin]
  });
  anexarCliqueCanvas(cQtd, charts.qtdMensal, MESES, "mesIdx", "line");

  // 3. Rosca Canais
  destruirGrafico("canal");
  renderLegendaDonut(d.donut);
  const cCanal = document.getElementById("chartCanal");
  const canalLabels = d.donut.map(function(x) { return x[0]; });
  charts.canal = new Chart(cCanal, {
    type: "doughnut",
    data: {
      labels: canalLabels,
      datasets: [{
        data: d.donut.map(function(x) { return x[1]; }),
        backgroundColor: d.donut.map(function(x, idx) {
          const base = PALETA_PBI[idx % PALETA_PBI.length];
          return (!estado.canal || estado.canal === x[0]) ? base : "#e2e8f0";
        }),
        borderColor: "#ffffff",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "52%",
      plugins: { legend: { display: false }, tooltip: { enabled: true } }
    }
  });
  anexarCliqueCanvas(cCanal, charts.canal, canalLabels, "canal", "doughnut");

  // 4. Top 5 Motivos de Quarentena
  destruirGrafico("topQuar");
  const cQuar = document.getElementById("chartTopQuar");
  const quarLabels = d.top5_quar.map(function(x) { return x[0]; });
  charts.topQuar = new Chart(cQuar, {
    type: "bar",
    data: {
      labels: quarLabels,
      datasets: [{
        data: d.top5_quar.map(function(x) { return x[1]; }),
        backgroundColor: d.top5_quar.map(function(x) {
          return (!estado.quar || estado.quar === x[0]) ? "#113b66" : "#cbd5e1";
        }),
        borderRadius: 2,
        barPercentage: 0.58
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y",
      plugins: { legend: { display: false }, tooltip: { enabled: true } },
      scales: {
        x: {
          grace: "20%",
          ticks: { display: false },
          grid: { display: false },
          border: { display: false }
        },
        y: {
          ticks: { color: "#111827", font: { size: 10.5, weight: "600" } },
          grid: { display: false },
          border: { display: false }
        }
      }
    },
    plugins: [etiquetasPBIPlugin]
  });
  anexarCliqueCanvas(cQuar, charts.topQuar, quarLabels, "quar", "bar");

  // 5. Top 5 Categorias
  destruirGrafico("topCat");
  const cCat = document.getElementById("chartTopCat");
  const catLabels = d.top5_cat.map(function(x) { return x[0]; });
  charts.topCat = new Chart(cCat, {
    type: "bar",
    data: {
      labels: catLabels,
      datasets: [{
        data: d.top5_cat.map(function(x) {
          return Math.round(x[1] * ((estado.mesIdx !== null || estado.canal) ? fator : 1));
        }),
        backgroundColor: d.top5_cat.map(function(x) {
          return (!estado.cat || estado.cat === x[0]) ? "#113b66" : "#cbd5e1";
        }),
        borderRadius: 2,
        barPercentage: 0.54
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: true } },
      scales: eixosPBI
    },
    plugins: [etiquetasPBIPlugin]
  });
  anexarCliqueCanvas(cCat, charts.topCat, catLabels, "cat", "bar");

  // 6. Tabela Top 5 País
  renderTabelaPaises(d.top5_pais, (estado.mesIdx !== null || estado.canal || estado.cat) ? fator : 1);
}

let resizeTimer;
window.addEventListener("resize", function() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function() {
    renderDashboard();
  }, 150);
});

renderDashboard();
