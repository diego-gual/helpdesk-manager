const form = document.getElementById("uploadForm"); 


form.addEventListener('submit', async (e) => {
    
    e.preventDefault()

    const description = document.getElementById("description").value;
    console.log(description);


    const datos = new FormData(form)

    try {
        const respuesta = await fetch('http://localhost:3000/subir', {
            method: 'POST',
            body: datos
        })

        const resultado = await respuesta.text()

        console.log(resultado)

    } catch (error) {
        mensaje.textContent = 'Error, vuelva a intentar luego'
    }
})