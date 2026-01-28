// ===============================
// Cargar carrito
// ===============================

const carrito = JSON.parse(localStorage.getItem("carrito")) || [];

const resumen = document.getElementById("resumenPedido");
const totalSpan = document.getElementById("totalCompra");
const form = document.getElementById("checkoutForm");
const toast = document.getElementById("toastSuccess");

let total = 0;


// ===============================
// Generar texto del pedido
// ===============================

function generarTextoPedido() {

  let texto = "";

  carrito.forEach(item => {

    texto += `
${item.nombre} (${item.talle}) x${item.cantidad}
$${(item.precio * item.cantidad).toLocaleString("es-AR")}

`;
  });

  return texto;
}


// ===============================
// Calcular total actual
// ===============================

function calcularTotalActual() {

  let suma = 0;

  carrito.forEach(item => {
    suma += Number(item.precio) * Number(item.cantidad);
  });

  return suma;
}


// ===============================
// Mostrar resumen
// ===============================

function mostrarResumen() {

  if (!resumen || !totalSpan) return;

  resumen.innerHTML = "";
  total = 0;

  carrito.forEach(item => {

    const precio = Number(item.precio);
    const cantidad = Number(item.cantidad);

    const subtotal = precio * cantidad;

    const div = document.createElement("div");
    div.classList.add("resumen-item");

    div.innerHTML = `
      <span>${item.nombre} (${item.talle}) x${cantidad}</span>
      <span>$${subtotal.toLocaleString("es-AR")}</span>
    `;

    resumen.appendChild(div);

    total += subtotal;
  });

  totalSpan.textContent = total.toLocaleString("es-AR");
}

mostrarResumen();


// ===============================
// Enviar pedido
// ===============================

form.addEventListener("submit", e => {

  e.preventDefault();

  if (carrito.length === 0) {
    alert("El carrito está vacío");
    return;
  }

  const btn = document.querySelector(".btn-pagar");
  const progressContainer = document.getElementById("progressContainer");
  const progressBar = document.getElementById("progressBar");

  // Bloquear botón
  btn.disabled = true;
  btn.textContent = "Procesando...";

  // Mostrar barra
  progressContainer.style.display = "block";


  // Iniciar progreso fake
  let progreso = 0;

  const intervalo = setInterval(() => {

    if (progreso < 90) {
      progreso += 10;
      progressBar.style.width = progreso + "%";
    }

  }, 300);



  const data = {
    nombre: form.nombre.value,
    email: form.email.value,
    telefono: form.telefono.value,
    direccion: form.direccion.value,
    ciudad: form.ciudad.value,
    pedido: generarTextoPedido(),
    total: total
  };



  // Enviar mail
  emailjs.send(
    "service_z7dok6h",
    "template_n8lcjjg",
    data
  )
  .then(() => {

    clearInterval(intervalo);

    // Completar barra
    progressBar.style.width = "100%";


    // Mostrar éxito
    const toast = document.getElementById("toastSuccess");

    toast.classList.add("show");


    // WhatsApp
    const mensaje = `
Hola! Hice un pedido:

Nombre: ${data.nombre}
Tel: ${data.telefono}
Dirección: ${data.direccion}

Pedido:
${generarTextoPedido()}

Total: $${total}
`;

    const telefonoTienda = "5492625527155";

    const url = `https://wa.me/${telefonoTienda}?text=${encodeURIComponent(mensaje)}`;


    // Abrir WhatsApp
    setTimeout(() => {
      window.open(url, "_blank");
    }, 2500);


    // Limpiar carrito
    localStorage.removeItem("carrito");


    // Redirigir
    setTimeout(() => {
      window.location.href = "index.html";
    }, 4500);

  })
  .catch(err => {

    console.error(err);

    clearInterval(intervalo);

    alert("Error al enviar pedido. Intentá nuevamente.");

    btn.disabled = false;
    btn.textContent = "Confirmar Pedido";

    progressContainer.style.display = "none";
    progressBar.style.width = "0%";
  });

  


});
