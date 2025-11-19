// OBJETIVOS PERSONALIZABLES
let objetivo = 0;
const OBJ_PROT = 180;
const OBJ_CARB = 350;
const OBJ_FAT = 70;

// TABLAS EN CRUDO (100 g / 100 ml)
const tabla = {
  avena: { kcal: 389, prot: 17, carb: 66, fat: 7 },
  arroz: { kcal: 360, prot: 7, carb: 80, fat: 1 },
  pollo: { kcal: 165, prot: 31, carb: 0, fat: 4 },
  leche: { kcal: 61, prot: 3.2, carb: 4.8, fat: 3.3 }, // 100 ml
  miel: { kcal: 304, prot: 0.3, carb: 82, fat: 0 },
  tomate: { kcal: 18, prot: 0.9, carb: 3.9, fat: 0.2 },
  lechuga: { kcal: 15, prot: 1.4, carb: 2.9, fat: 0.2 }
};

// HUEVO EN UNIDADES
const huevoUnidad = {
  kcal: 75,
  prot: 6,
  carb: 0.6,
  fat: 5
};

let alimentos = [];

// BOTÓN CALCULAR
const btn = document.getElementById("calcBtn");
btn.addEventListener("click", () => {
  const edad = parseInt(document.getElementById("edad").value);
  const peso = parseFloat(document.getElementById("peso").value);
  const altura = parseFloat(document.getElementById("altura").value);
  const sexo = document.getElementById("sexo").value;
  const frecuencia = document.getElementById("frecuencia").value;
  const deficit = document.querySelector("input[name='deficit']:checked").value;

  let tmb = sexo === "hombre"
    ? 10 * peso + 6.25 * altura - 5 * edad + 5
    : 10 * peso + 6.25 * altura - 5 * edad - 161;

  const factores = {
    sedentario: 1.2,
    ligero: 1.375,
    moderado: 1.55,
    intenso: 1.725,
    "muy intenso": 1.9
  };

  let tdee = tmb * factores[frecuencia];

  if (deficit === "moderado") tdee *= 0.85;
  if (deficit === "agresivo") tdee *= 0.75;

  objetivo = Math.round(tdee);
  document.getElementById("defOut").textContent = objetivo + " kcal";
  document.getElementById("resultCard").classList.remove("d-none");

  actualizarComparacion();
});


// AGREGAR ALIMENTO
const addFoodBtn = document.getElementById("addFoodBtn");
addFoodBtn.addEventListener("click", () => {
  const name = document.getElementById("foodName").value;
  const grams = parseFloat(document.getElementById("foodGrams").value);

  if (!grams || grams <= 0) return;

  let datos;

  if (name === "huevo") {
    datos = {
      kcal: huevoUnidad.kcal * grams,
      prot: huevoUnidad.prot * grams,
      carb: huevoUnidad.carb * grams,
      fat: huevoUnidad.fat * grams
    };
  } else {
    const ref = tabla[name];
    datos = {
      kcal: Math.round(ref.kcal * grams / 100),
      prot: +(ref.prot * grams / 100).toFixed(1),
      carb: +(ref.carb * grams / 100).toFixed(1),
      fat: +(ref.fat * grams / 100).toFixed(1)
    };
  }

  alimentos.push({ name, grams, ...datos });

  actualizarLista();
  actualizarComparacion();
});


// LISTA VISUAL
function actualizarLista() {
  const ul = document.getElementById("foodList");
  ul.innerHTML = "";

  alimentos.forEach((a, i) => {
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.innerHTML = `
      <span><b>${a.name}</b> — ${a.grams}${a.name === 'huevo' ? ' unidades' : ' g/ml'} — ${a.kcal} kcal</span>
      <button class="btn btn-danger btn-sm" onclick="eliminar(${i})">X</button>
    `;
    ul.appendChild(li);
  });

  document.getElementById("foodTotalBox").classList.toggle("d-none", alimentos.length === 0);
}

function eliminar(i) {
  alimentos.splice(i, 1);
  actualizarLista();
  actualizarComparacion();
}

// SUMATORIAS + DIFERENCIAS
function actualizarComparacion() {
  let t = 0, p = 0, c = 0, g = 0;

  alimentos.forEach(a => {
    t += a.kcal;
    p += a.prot;
    c += a.carb;
    g += a.fat;
  });

  document.getElementById("foodTotal").textContent = t;
  document.getElementById("foodProt").textContent = p.toFixed(1);
  document.getElementById("foodCarb").textContent = c.toFixed(1);
  document.getElementById("foodFat").textContent = g.toFixed(1);

  const diff = t - objetivo;
  document.getElementById("foodDiff").textContent = objetivo ? diff + " kcal" : "—";

  // DIFERENCIA MACROS
  const diffProt = p - OBJ_PROT;
  const diffCarb = c - OBJ_CARB;
  const diffFat = g - OBJ_FAT;

  document.getElementById("protDiff").textContent = objetivo ? diffProt.toFixed(1) + " g" : "—";
  document.getElementById("carbDiff").textContent = objetivo ? diffCarb.toFixed(1) + " g" : "—";
  document.getElementById("fatDiff").textContent = objetivo ? diffFat.toFixed(1) + " g" : "—";
}
