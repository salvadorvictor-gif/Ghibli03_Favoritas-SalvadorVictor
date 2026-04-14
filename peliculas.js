const tarjeta = document.getElementById('peliculasGH')
const urlGhibli = 'https://ghibliapi.vercel.app/films'

const textoBusqueda = document.getElementById('textoBusqueda')
const botonBuscar = document.getElementById('botonBuscar')
const contenedorFavoritas = document.getElementById('peliculasFav')

//Sección de peliculas favoritas

//Aqui guardo en el local storage las peliculas marcadas como favoritas con el botón
function getFavoritas() {
    return JSON.parse(localStorage.getItem('favoritasGhibli') || '[]')
}

function guardarFavoritas(favs) {
    localStorage.setItem('favoritasGhibli', JSON.stringify(favs))
}

function esFavorita(id) {
    return getFavoritas().some(f => f.id === id)
}

function cambiarFavorita(pelicula) {
    let favs = getFavoritas()
    if (esFavorita(pelicula.id)) {
        favs = favs.filter(f => f.id !== pelicula.id)
    } else {
        favs.push({
            id: pelicula.id,
            title: pelicula.title,
            image: pelicula.image,
            director: pelicula.director,
            release_date: pelicula.release_date,
            rt_score: pelicula.rt_score
        })
    }
    guardarFavoritas(favs)
    mostrarFavoritas()
}

// Aquí se muestran las peliculas marcadas como favoritas en una caja y se les añade un botón para eliminar

function mostrarFavoritas() {
    const favs = getFavoritas()
    const favVacia = document.getElementById('favVacia')

    if (favs.length === 0) {
        contenedorFavoritas.innerHTML = ''
        contenedorFavoritas.appendChild(favVacia)
        return
    }

    contenedorFavoritas.innerHTML = ''

    favs.forEach(pelicula => {
        contenedorFavoritas.innerHTML += `
            <div class="card " style="width: 18rem;">
                <img src="${pelicula.image}" class="card-img-top" alt="imagen de ${pelicula.title}">
                <div class="card-body">
                    <h5 class="card-title">${pelicula.title}</h5>
                    <p class="card-text">-${pelicula.release_date}-</p>
                </div>
                <ul class="list-group list-group-flush">
                    <li class="list-group-item">${pelicula.director}</li>
                    <li class="list-group-item">Puntuación: <span class="puntuacion">${pelicula.rt_score}</span></li>
                </ul>
                <div class="card-footer">
                    <button class="btn btn-outline-danger w-100" onclick="eliminarFavorita('${pelicula.id}')">
                        Eliminar de favoritas
                    </button>
                </div>
            </div>`
    })

    // Actualiza el estado de los botones en las tarjetas visibles
    actualizarBotonesFav()
}

function eliminarFavorita(id) {
    let favs = getFavoritas().filter(f => f.id !== id)
    guardarFavoritas(favs)
    mostrarFavoritas()
}

//Esta función cambia el estilo del botón "favorita" al hacer clic en este para saber que ya ha sido marcada como favorita
function actualizarBotonesFav() {
    document.querySelectorAll('[data-id]').forEach(btn => {
        const id = btn.dataset.id
        if (esFavorita(id)) {
            btn.textContent = 'Favorita'
            btn.classList.remove('btn-outline-warning')
            btn.classList.add('btn-warning')
        } else {
            btn.textContent = 'Favorita'
            btn.classList.remove('btn-warning')
            btn.classList.add('btn-outline-warning')
        }
    })
}

// Función para crear las tarjetas base 

function crearTarjeta(pelicula) {
    const fav = esFavorita(pelicula.id)
    return `
        <div class="card" style="width: 20rem;">
            <img src="${pelicula.image}" class="card-img-top" alt="imagen de ${pelicula.title}">
            <div class="card-body">
                <h5 class="card-title">${pelicula.title}</h5>
                <p class="card-text">-${pelicula.release_date}-</p>
            </div>
            <ul class="list-group list-group-flush">
                <li class="list-group-item">${pelicula.director}</li>
                <li class="list-group-item">Puntuación: <span class="puntuacion">${pelicula.rt_score}</span></li>
            </ul>
            <div class="card-footer">
                <button class="btn ${fav ? 'btn-warning' : 'btn-outline-warning'} w-100"
                    data-id="${pelicula.id}"
                    onclick='cambiarFavorita(${JSON.stringify({
                        id: pelicula.id,
                        title: pelicula.title,
                        image: pelicula.image,
                        director: pelicula.director,
                        release_date: pelicula.release_date,
                        rt_score: pelicula.rt_score
                    })})'>
                    ${fav ? 'Favorita' : 'Favorita'}
                </button>
            </div>
        </div>`
}


function cargarPeliculas() {
    fetch(urlGhibli)
        .then(respuesta => respuesta.json())
        .then(datos => {
            tarjeta.innerHTML = ''
            datos.forEach(pelicula => {
                tarjeta.innerHTML += crearTarjeta(pelicula)
            })
        })
}

//Función para buscar peliculas 
function buscarPeli(termino) {
    fetch(urlGhibli)
        .then(res => res.json())
        .then(datos => {
            tarjeta.innerHTML = ''
            let encontrada = false

            datos.forEach(pelicula => {
                if (pelicula.title.toLowerCase().includes(termino.toLowerCase())) {
                    encontrada = true
                    tarjeta.innerHTML += crearTarjeta(pelicula)
                }
            })

            if (!encontrada) {
                tarjeta.innerHTML = `<p class="display-6">No hay ninguna película que coincida</p>`
            }
        })
}

//LLamada de funciones al abrir la página

cargarPeliculas()
mostrarFavoritas()

//Event listener para el boton de busqueda arriba a la derecha
botonBuscar.addEventListener('click', () => {
    const termino = textoBusqueda.value
    buscarPeli(termino)
})