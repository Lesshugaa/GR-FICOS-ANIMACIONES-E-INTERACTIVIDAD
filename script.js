/* ===============================================
   Actividad 19 · p5.js (Processing en la web)
   - Elipse que se mueve y rebota
   - Iniciales con figuras geométricas
   - Fondo e imagen adicional cargados por el usuario
   - Interactividad con clic para cambiar color/velocidad
   =============================================== */

let x, y;                 // posición de la elipse
let vx = 4, vy = 3;       // velocidad
let diam = 60;            // diámetro
let ballColor;            // color actual de la elipse

let bgGraphics = null;    // fondo cargado por el usuario (p5.Image)
let extraImage = null;    // imagen extra (p5.Image)
let paused = false;

function setup() {
  const w = Math.min(980, windowWidth - 24);
  const h = Math.round(w * 9 / 16); // relación 16:9
  const canvas = createCanvas(w, h);
  canvas.parent("lienzo");

  // posición inicial al centro
  x = width / 2;
  y = height / 2;

  // color inicial
  ballColor = color(255, 80, 95);

  // UI: enlazar sliders/labels y botones
  const diametro = document.getElementById("diametro");
  const diametroVal = document.getElementById("diametroVal");
  const velocidad = document.getElementById("velocidad");
  const velocidadVal = document.getElementById("velocidadVal");
  const bgFile = document.getElementById("bgFile");
  const imgFile = document.getElementById("imgFile");
  const btnReiniciar = document.getElementById("btnReiniciar");
  const btnToggle = document.getElementById("btnToggle");

  diametro.addEventListener("input", () => {
    diam = parseInt(diametro.value, 10);
    diametroVal.textContent = String(diam);
  });
  velocidad.addEventListener("input", () => {
    const v = parseInt(velocidad.value, 10);
    velocidadVal.textContent = String(v);
    // mantener dirección, ajustar magnitud
    vx = Math.sign(vx || 1) * v;
    vy = Math.sign(vy || 1) * Math.max(1, Math.round(v * 0.75));
  });

  // Carga de imágenes de usuario
  bgFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => loadImage(reader.result, (img) => {
      // escalar fondo al lienzo
      bgGraphics = createGraphics(width, height);
      img.resize(width, 0);
      const yOff = (height - img.height) / 2;
      bgGraphics.image(img, 0, yOff);
    });
    reader.readAsDataURL(file);
  });

  imgFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => loadImage(reader.result, (img) => {
      // escalar imagen extra a 15% del ancho
      const targetW = Math.round(width * 0.15);
      img.resize(targetW, 0);
      extraImage = img;
    });
    reader.readAsDataURL(file);
  });

  btnReiniciar.addEventListener("click", () => {
    x = width / 2;
    y = height / 2;
    vx = 4 * Math.sign(vx || 1);
    vy = 3 * Math.sign(vy || 1);
    ballColor = color(255, 80, 95);
  });

  btnToggle.addEventListener("click", () => {
    paused = !paused;
    loop();
  });

  textFont("system-ui, Segoe UI, Arial");
}

function windowResized() {
  const w = Math.min(980, windowWidth - 24);
  const h = Math.round(w * 9 / 16);
  resizeCanvas(w, h);
  // re-procesar fondo al nuevo tamaño
  if (bgGraphics) {
    const temp = bgGraphics.get();
    bgGraphics = createGraphics(width, height);
    temp.resize(width, 0);
    const yOff = (height - temp.height) / 2;
    bgGraphics.image(temp, 0, yOff);
  }
}

function draw() {
  if (paused) {
    noLoop();
    return;
  }

  // Fondo
  if (bgGraphics) {
    image(bgGraphics, 0, 0);
  } else {
    // degrade suave si no hay imagen de fondo
    for (let i = 0; i < height; i++) {
      const t = i / height;
      const c = lerpColor(color(6, 14, 40), color(2, 8, 24), t);
      stroke(c);
      line(0, i, width, i);
    }
  }

  // Imagen extra (esquina sup. derecha)
  if (extraImage) {
    image(extraImage, width - extraImage.width - 12, 12);
  }

  // Elipse animada que rebota
  noStroke();
  fill(ballColor);
  ellipse(x, y, diam, diam);

  x += vx;
  y += vy;

  // rebote contra los bordes
  const r = diam / 2;
  if (x > width - r || x < r) {
    vx *= -1;
    // pequeño destello al rebotar
    ballColor = color(random(180, 255), random(120, 220), random(120, 255));
  }
  if (y > height - r || y < r) {
    vy *= -1;
    ballColor = color(random(180, 255), random(120, 220), random(120, 255));
  }

  // Iniciales dibujadas con figuras geométricas
  drawInitials();
}

/* ----------------------------------------------------
   Dibujo de iniciales con figuras (modificá a tu gusto)
   Ejemplo: “M” + “A” usando line(), rect(), triangle(), arc(), ellipse()
   Sustituí estas por tus propias letras/posiciones.
----------------------------------------------------- */
function drawInitials() {
  stroke(220);
  strokeWeight(6);
  noFill();

  // Letra M (izquierda)
  const mx = 80, my = height - 140, mh = 100, mw = 90;
  // dos columnas
  line(mx, my, mx, my - mh);
  line(mx + mw, my, mx + mw, my - mh);
  // vértices internos
  line(mx, my - mh, mx + mw / 2, my - mh / 2);
  line(mx + mw, my - mh, mx + mw / 2, my - mh / 2);

  // Letra A (derecha)
  const ax = 240, ay = height - 40, ah = 140, aw = 110;
  // patas de la A
  line(ax, ay, ax + aw / 2, ay - ah);
  line(ax + aw, ay, ax + aw / 2, ay - ah);
  // travesaño (rect pequeño)
  rect(ax + aw * 0.27, ay - ah * 0.45, aw * 0.46, 10, 4);

  // adorno con arco y elipse (demostrando más primitivas)
  arc(ax + aw / 2, ay - ah - 18, 40, 40, PI, TWO_PI);
  ellipse(mx + mw / 2, my - mh - 18, 28, 28);
}

/* ----------------------------------------------------
   Interactividad
   - Clic: cambia el color y modifica ligeramente la velocidad
----------------------------------------------------- */
function mousePressed() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
  // cambio de color aleatorio vistoso
  ballColor = color(random(80,255), random(80,255), random(80,255));
  // variar levemente velocidad manteniendo dirección
  const bump = random(0.4, 1.1);
  vx = constrain(vx * bump, -16, 16);
  vy = constrain(vy * bump, -16, 16);
}
