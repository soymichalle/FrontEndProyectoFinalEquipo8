import { mostrarProductos } from "./listaProductos.js";

const cuerpoTabla = document.getElementById("cuerpo-tabla");

if (cuerpoTabla) {
  cuerpoTabla.addEventListener("click", (e) => {

    const boton = e.target.closest(".btn-editar");

    if (!boton) return;

    const fila = boton.closest("tr");
    if (!fila) return;

    // * Recuperamos el ID del producto
    const idProducto = fila.dataset.id ?? boton.dataset.id;

    // * Recuperamos los productos de localStorage
    let productos = JSON.parse(localStorage.getItem("productos")) || [];

    const productoActual = productos.find(p => String(p.id) === String(idProducto));

    if (!productoActual) {
      console.warn("No se encontró el producto con id:", idProducto);
      return;
    }

    // * Se identifican celdas
    const celdaNombre = fila.querySelector(".campo-nombre");
    const celdaProveedor = fila.querySelector(".campo-proveedor");
    const selectCategoria = fila.querySelector(".campo-categoria select");
    const celdaPrecio = fila.querySelector(".campo-precio");
    const celdaStock = fila.querySelector(".campo-stock");

    const enEdicion = boton.classList.contains("en-edicion");

    if (!enEdicion) {

      const valNombre = productoActual.nombre ?? celdaNombre.textContent.trim();
      const valProveedor = productoActual.proveedor ?? celdaProveedor.textContent.trim();
      const valPrecio = productoActual.precio ?? "";
      const valStock = productoActual.stock ?? celdaStock.textContent.trim();

      celdaNombre.innerHTML = `<input type="text" class="form-control form-control-sm input-nombre">`;
      celdaProveedor.innerHTML = `<input type="text" class="form-control form-control-sm input-proveedor">`;

      // * Se asignan los valores por propiedad para evitar problemas si hay comillas
      fila.querySelector(".input-nombre").value = valNombre;
      fila.querySelector(".input-proveedor").value = valProveedor;

      if (selectCategoria) {
        selectCategoria.removeAttribute("disabled");
      }

      celdaPrecio.innerHTML = `<input type="number" class="form-control form-control-sm input-precio">`;
      celdaStock.innerHTML = `<input type="number" class="form-control form-control-sm input-stock">`;

      fila.querySelector(".input-precio").value = valPrecio;
      fila.querySelector(".input-stock").value = valStock;

      boton.textContent = "Guardar";
      boton.classList.remove("btn-primary");
      boton.classList.add("btn-success", "en-edicion");

    } else {

      const inputNombre = fila.querySelector(".input-nombre");
      const inputProveedor = fila.querySelector(".input-proveedor");
      const inputPrecio = fila.querySelector(".input-precio");
      const inputStock = fila.querySelector(".input-stock");

      const nuevoNombre = inputNombre ? inputNombre.value.trim() : "";
      const nuevoProveedor = inputProveedor ? inputProveedor.value.trim() : "";
      const nuevaCategoria = selectCategoria ? selectCategoria.value : "";
      const nuevoPrecio = inputPrecio ? Number(inputPrecio.value) : NaN;
      const nuevoStock = inputStock ? Number(inputStock.value) : NaN;

      if (
        !nuevoNombre ||
        !nuevoProveedor ||
        !nuevaCategoria ||
        !Number.isFinite(nuevoPrecio) ||
        nuevoPrecio <= 0 ||
        !Number.isInteger(nuevoStock) ||
        nuevoStock < 0
      ) {
        alert("Por favor, completa todos los campos correctamente.");
        return;
      }

      // * Se actualizan sus propiedades
      productoActual.nombre = nuevoNombre;
      productoActual.proveedor = nuevoProveedor;
      productoActual.categoria = nuevaCategoria;
      productoActual.precio = nuevoPrecio;
      productoActual.stock = nuevoStock;

      // * Actualizamos localStorage
      localStorage.setItem("productos", JSON.stringify(productos));

      if (selectCategoria) {
        selectCategoria.setAttribute("disabled", "true");
      }

      boton.textContent = "Editar";
      boton.classList.remove("btn-success", "en-edicion");
      boton.classList.add("btn-primary");

      // * Se vuelve a renderizar la tabla para mantener formato y datos sincronizados
      mostrarProductos();

      console.log("Producto actualizado con éxito:", productoActual);
    }

  });
}