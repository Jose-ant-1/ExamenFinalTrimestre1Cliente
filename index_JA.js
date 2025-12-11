import { datosUE } from "./uecountries_JA.js";

function generarListaPaises(listaDePaisesAListar) {
    return listaDePaisesAListar.map(pais => `
        <li id="${pais.pais}" class="paises-list" value="${pais.pais}">${pais.pais}</li>`)
        .sort()
        .join('');
}

function tomarTiposRegimen(listaATomarRegimen) {
    const regimenes = [];
    listaATomarRegimen.forEach(pais => {
        if (!regimenes.includes(pais.regimen_politico.tipo)) {regimenes.push(pais.regimen_politico.tipo);}
    })
    return regimenes;
}

function tomarOtrosIdiomas(otrosIdiomas) {
    if (!otrosIdiomas) return '';

    return otrosIdiomas.split(",").map(e =>
        // Es importante que el input y el botón estén dentro de un contenedor .language-row
        `<div class="language-row">
            <input type="text" value="${e.trim()}"><button class="language-delete-btn" data-language="${e.trim()}">Eliminar</button>
        </div>`
    ).join('');
}

document.addEventListener("DOMContentLoaded", () =>{
    let nombrePaisSeleccionado = null;

    // serie de valores tomados del html
    const paisesList = document.querySelector("#paisesList");
    const inputNombrePais = document.querySelector("#pais");
    const inputPoblacion = document.querySelector("#poblacion_nacional");
    const inputFechaAdhesion = document.querySelector("#fecha_adhesion");
    const inputCapital = document.querySelector("#capital");
    const inputIdiomaOficial = document.querySelector("#idioma_oficial");
    const divOtrosIdiomas = document.querySelector("#otrosIdiomasContainer");
    const selectTipoRegimen = document.querySelector("#regimen_tipo");
    const inputJefeEstado = document.querySelector("#jefe_estado")
    const btnMosrtarJson = document.querySelector("#mostrar_json");
    const textAreaJson = document.querySelector("#output");
    const btnAnyadirLenguage = document.querySelector("#addLanguageBtn");

    function guardarCambiosPais(nombrePais) {
        if (!nombrePais) return false;

        const index = datosUE.findIndex(p => p.pais === nombrePais);
        if (index === -1) return false;

        const paisAActualizar = datosUE[index];

        if (isNaN(inputPoblacion.value) || inputPoblacion.value.length <= 0) {
            inputPoblacion.value = paisAActualizar.poblacion_nacional;
        }

        paisAActualizar.poblacion_nacional = inputPoblacion.value;

        paisAActualizar.regimen_politico.tipo = selectTipoRegimen.value;

        const comprobarSiTieneNumero = /^[^0-9]*$/;
        const nuevoJefeEstado = inputJefeEstado.value.trim();
        if (comprobarSiTieneNumero.test(nuevoJefeEstado) && nuevoJefeEstado.length > 0) {
            // Si la validación es correcta, actualizamos el valor
            paisAActualizar.regimen_politico.jefe_estado = nuevoJefeEstado;
        } else {
            // Si la validación falla (contiene números), NO actualizamos
            inputJefeEstado.value = paisAActualizar.regimen_politico.jefe_estado;
        }
        paisAActualizar.regimen_politico.jefe_estado = inputJefeEstado.value;

        const inputsIdiomas = divOtrosIdiomas.querySelectorAll('.language-row input[type="text"]');

        const otrosIdiomasArray = Array.from(inputsIdiomas)
            .map(input => input.value.trim())
            .filter(value => value.length > 0);

        otrosIdiomasArray.forEach(idioma => {
            if (idioma === otrosIdiomasArray[otrosIdiomasArray.length - 1]) {
                console.log("se intentó añadir un idioma duplicado")
                return false;
            }
        })


        paisAActualizar.idiomas.otros_idiomas = otrosIdiomasArray.length > 0 ? otrosIdiomasArray.join(', ') : null;

/*
        if (!otrosIdiomasArray.find(idioma => idioma === otrosIdiomasArray[otrosIdiomasArray.lastIndexOf(1)])) {
            paisAActualizar.idiomas.otros_idiomas = otrosIdiomasArray.length > 0 ? otrosIdiomasArray.join(', ') : null;
            console.log("pasé por el find fantasma")
        }
 */

        console.log(` Datos actualizados para: ${nombrePais}`);
        return true;
    }


    // mostrar todos los tipos de regimen que hay
    const tiposDeRegimen = tomarTiposRegimen(datosUE)
    tiposDeRegimen.forEach(regimen => selectTipoRegimen.innerHTML += `<option value="${regimen}">${regimen}</option>`);
    // mostrar los paises que hay
    paisesList.innerHTML = generarListaPaises(datosUE);

    function agregarIdioma() {
        divOtrosIdiomas.innerHTML += `
        <div class="language-row">
            <input type="text"><button class="language-delete-btn">Eliminar</button>
        </div>
        `;
    }

    btnAnyadirLenguage.addEventListener("click", agregarIdioma)

    paisesList.addEventListener("click", e => {
        if (e.target.tagName !== 'LI') return;

        //eliminar el color del pais seleccionado anteriormente
        paisesList.querySelectorAll("li.selected").forEach((li) => li.classList.remove("selected"));
        //añadir color al pais seleccionado
        e.target.classList.add("selected");

        nombrePaisSeleccionado = e.target.innerText

        //tomar los datos del pais seleccionado
        let paisSeleccionado = datosUE.find(pais => pais.pais === nombrePaisSeleccionado)

        function mostrarDatosEnInput() {
            if (!paisSeleccionado) return;

            //mostrar todos los datos
            inputNombrePais.value = paisSeleccionado.pais;
            inputPoblacion.value = paisSeleccionado.poblacion_nacional;
            inputFechaAdhesion.value = paisSeleccionado.fecha_adhesion;
            inputCapital.value = paisSeleccionado.capital;
            inputIdiomaOficial.value = paisSeleccionado.idiomas.oficial;
            // Mostrar otros idiomas
            divOtrosIdiomas.innerHTML = tomarOtrosIdiomas(paisSeleccionado.idiomas.otros_idiomas);
            selectTipoRegimen.value = paisSeleccionado.regimen_politico.tipo;
            inputJefeEstado.value = paisSeleccionado.regimen_politico.jefe_estado;
        }

        mostrarDatosEnInput()

    });

    // 1. Inputs principales (Población, Jefe de Estado)
    [inputPoblacion, inputJefeEstado].forEach(input => {
        input.addEventListener('blur', () => {
            guardarCambiosPais(nombrePaisSeleccionado);
        });
    });

    // 2. Select (Régimen Político) - Usa 'change'
    selectTipoRegimen.addEventListener('change', () => {
        guardarCambiosPais(nombrePaisSeleccionado);
    });

    // 3. Delegación de eventos para inputs de Idiomas Dinámicos (al perder el foco)
    divOtrosIdiomas.addEventListener('blur', (e) => {
        // Solo guardar si el evento blur proviene de un input de texto dentro de .language-row
        if (e.target.tagName === 'INPUT' && e.target.closest('.language-row')) {
            guardarCambiosPais(nombrePaisSeleccionado);
        }
    }, true); // El tercer parámetro 'true' permite la captura del evento, más seguro para delegación.

    // 4. Delegación de eventos para el botón 'Eliminar' Idioma
    divOtrosIdiomas.addEventListener('click', (e) => {
        if (e.target.classList.contains('language-delete-btn')) {
            const row = e.target.closest('.language-row');
            if (row) {
                row.remove();
                // Importante: Volver a guardar inmediatamente para que el array se actualice sin el idioma eliminado.
                guardarCambiosPais(nombrePaisSeleccionado);
            }
        }
    });

    btnMosrtarJson.addEventListener("click", e => {
        e.preventDefault();

        if (!nombrePaisSeleccionado) {
            textAreaJson.value = "Selecciona un país de la lista primero para ver su JSON.";
            return;
        }

        // Ya no llamamos a guardarCambiosPais aquí, ya que se hizo al perder el foco del campo.
        let index = datosUE.findIndex(p => p.pais === nombrePaisSeleccionado);

        if (index !== -1) {
            textAreaJson.value = JSON.stringify(datosUE[index], null, 2);
        } else {
            textAreaJson.value = `Error: No se encontró el país: ${nombrePaisSeleccionado}`;
        }
    })

});