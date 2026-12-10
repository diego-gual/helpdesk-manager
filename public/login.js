const form = document.getElementById('loginForm')
const inputUsuario = document.getElementById('usuario')
const inputContra = document.getElementById('contra')
const mensaje = document.getElementById('mensaje')

form.addEventListener('submit', async (e) => {

    e.preventDefault()
    mensaje.textContent = ''

    const usuario = inputUsuario.value.trim()
    const contra = inputContra.value

    try {
        const respuesta = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, contra })
        })

        if (respuesta.ok) {
            location.href = 'index.html'
        } else if (respuesta.status === 429) {
            mensaje.textContent = 'Demasiados intentos. Espera unos minutos.'
        } else {
            mensaje.textContent = 'Usuario o contraseña incorrectos'
            inputContra.value = ''
        }

    } catch (error) {
        mensaje.textContent = 'Error, vuelva a intentar luego'
    }
})