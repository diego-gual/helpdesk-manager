const form = document.getElementById("uploadForm"); 


form.addEventListener('submit', async (e) => {
    
    e.preventDefault()

    const description = document.getElementById("description").value;
    console.log(description);


    const datos = new FormData(form)
    const mensaje = document.getElementById('mensajeSolicitud')
    mensaje.textContent = ''

    try {
        const respuesta = await fetch('http://localhost:3000/subir', {
            method: 'POST',
            body: datos
        })

        const resultado = await respuesta.text()

        if (respuesta.ok) {
            form.reset()
            mensaje.style.color = 'green'
        } else {
            mensaje.style.color = 'red'
        }

        mensaje.textContent = resultado

    } catch (error) {
        mensaje.style.color = 'red'
        mensaje.textContent = 'No se pudo conectar con el servidor.'
    }
})


//PA LOS USUARIOS: SOLICITUDES RESPONDIDAS

async function cargarRespondidas() {
    const pedido = await fetch('/respondidas')
    const respondidas = await pedido.json()

    if (respondidas.length === 0) return

    const zona = document.getElementById('respondidas')

    const titulo = document.createElement('h2')
    titulo.textContent = 'Solicitudes respondidas'
    zona.append(titulo)

    for (const s of respondidas) {
        const tarjeta = document.createElement('div')
        tarjeta.className = 'respondida'

        const desc = document.createElement('p')
        desc.textContent = 'Solicitud: ' + s.descripcion

        const resp = document.createElement('p')
        resp.textContent = 'Respuesta: ' + s.respuesta

        tarjeta.append(desc, resp)
        zona.append(tarjeta)
    }
}


//PAL ADMINss

fetch('/estado')
    .then(r => r.json())
    .then(async d => {
        document.getElementById('adminsito').hidden = !d.admin

        if (!d.admin) {
            cargarRespondidas()
            return
        }

        const lista = await fetch('/solicitudes')
        const contador = await lista.json()
        
        
        const admins = document.getElementById('sol')
        admins.innerHTML = `
            <h3 style = "grid-column: 1 / -1;">Cantidad de solicitudes (${contador.length})</h3>
            <br>
        `
        

        for (let i = 0; i < contador.length; i++) {
            const admins = document.getElementById('sol')
            admins.innerHTML += `
            <div class="solicitud">
                <img style = "width: 400px; heigth: 400px; "src="${'/evidencias/' + contador[i].archivo}" alt="Imagen">
                <p class="descripcion">${contador[i].descripcion}</p>
                ${contador[i].respuesta
                    ? `<p class="resuelto">Resuelto</p>
                       <p class="descripcion">${contador[i].respuesta}</p>`
                    : `<form class="respuestaform" data-i="${i}">
                           <input type="text" name="respuesta" required placeholder="Escribe tu respuesta">
                           <button type="submit">Enviar respuesta</button>
                       </form>`}
            </div>
            `
        
        }

        const vaciarusuarios = document.getElementById('parausuarios')
        vaciarusuarios.innerHTML= ''


        admins.addEventListener('submit', async (e) => {
            e.preventDefault()

            const formulario = e.target
            const datos = new FormData(formulario)

            datos.append('etiqueta', formulario.dataset.i)
            
            try {
                const respuesta = await fetch('/subirrespuesta', {
                    method: 'POST',
                    body: datos
                })
                
                if (respuesta.ok) {
                    location.reload()
                }
            } catch (error) {
                console.log("error al enviar")
            }
        })


        const btn = document.getElementById('btnLogin')
        btn.textContent = 'Cerrar sesion'
        btn.onclick = async (e) => {
            e.preventDefault()
            await fetch('/logout', { method: 'POST' })
            location.reload()
        }
    })
