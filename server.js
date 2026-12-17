require('dotenv').config()
const express = require('express')
const session = require('express-session')
const multer = require('multer')
const fs = require('fs')
const app = express()
const path = require('path')

const { ADMIN_USER, ADMIN_PASS, SESSION_SECRET } = process.env

if (!ADMIN_USER || !ADMIN_PASS || !SESSION_SECRET) {
    console.error('Faltan variables en el archivo .env (mira .env.example)')
    process.exit(1)
}


//PAL GITHUB

if (!fs.existsSync('solicitudes.json')) fs.writeFileSync('solicitudes.json', '[]')
fs.mkdirSync('imagenes-solicitudes', { recursive: true })





app.use(express.json())
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 }
}))


//PA Q SE VEA SOLO EL PUBLIC
app.use(express.static(path.join(__dirname, 'public')))



app.post('/login', (req, res) => {
    const { usuario, contra } = req.body

    if (usuario === ADMIN_USER && contra === ADMIN_PASS) {
        req.session.esAdmin = true
        return res.json({ ok: true })
    }

    res.status(401).json({ ok: false })
})

app.post('/logout', (req, res) => {
    req.session.destroy(() => res.json({ ok: true }))
})

app.get('/estado', (req, res) => {
    res.json({ admin: !!req.session.esAdmin })
})


//SISTEMA DE SOLICITUDES


const storage = multer.diskStorage({
    destination: 'imagenes-solicitudes/',   
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()
        const contador = fs.readdirSync('imagenes-solicitudes').length
        cb(null, 'solicitud'+ contador + extension);
    }
});




const TIPOS_PERMITIDOS = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
}

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()

        if (TIPOS_PERMITIDOS[extension] !== file.mimetype) {
            const error = new Error('Solo se permiten imágenes PNG, JPG o JPEG.')
            error.status = 400
            return cb(error)
        }

        cb(null, true)
    }
});

function esImagenValida(ruta) {
    const fd = fs.openSync(ruta, 'r')
    const cabecera = Buffer.alloc(8)
    fs.readSync(fd, cabecera, 0, 8, 0)
    fs.closeSync(fd)

    const esPng = cabecera.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    const esJpg = cabecera[0] === 0xff && cabecera[1] === 0xd8 && cabecera[2] === 0xff

    return esPng || esJpg
}




app.post('/subir', upload.single('image'), (req, res) => {

    if (!req.file) {
        return res.status(400).send('Debes adjuntar una imagen.')
    }

    if (!esImagenValida(req.file.path)) {
        fs.unlinkSync(req.file.path)
        return res.status(400).send('El archivo no es una imagen PNG o JPG válida.')
    }

    const solicitudes = JSON.parse(
        fs.readFileSync('solicitudes.json', 'utf8')
    );

    const contador = fs.readdirSync('imagenes-solicitudes').length - 1

    const nuevaSolicitud = {
        numerosolicitud: 'Solicitud ' + contador,
        descripcion: req.body.description,
        archivo: req.file.filename
    };

    solicitudes.push(nuevaSolicitud);

    fs.writeFileSync(
        'solicitudes.json',
        JSON.stringify(solicitudes, null, 2)
    );

    res.send('Solicitud guardada correctamente');
});





app.get('/respondidas', (req, res) => {
    const solicitudes = JSON.parse(fs.readFileSync('solicitudes.json', 'utf8'))

    const respondidas = solicitudes
        .filter(s => s.respuesta)
        .map(s => ({ numero: s.numerosolicitud, descripcion: s.descripcion, respuesta: s.respuesta }))

    res.json(respondidas)
})






app.post('/subirrespuesta', adminreqst , upload.none(),  (req, res) => {

    const solicitudes = JSON.parse(
        fs.readFileSync('solicitudes.json', 'utf8')
    );
    const contador = req.body.etiqueta
    const info = req.body.respuesta


    solicitudes[contador].respuesta = info;


    fs.writeFileSync(
        'solicitudes.json',
        JSON.stringify(solicitudes, null, 2)
    );

    res.send('Solicitud guardada correctamente');
});






function adminreqst(req, res, next) {
    if (req.session.esAdmin) {
        next()
    } else {
        res.status(401).send('No autorizado')
    }
}

app.get('/solicitudes', adminreqst, (req, res) => {
    const solicitudes = JSON.parse(fs.readFileSync('solicitudes.json', 'utf8'))
    res.json(solicitudes)
})

app.use('/evidencias', adminreqst, express.static(path.join(__dirname, 'imagenes-solicitudes')))



app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).send('La imagen supera el límite de 5 MB.')
        }
        return res.status(400).send('No se pudo procesar el archivo enviado.')
    }

    if (err.status === 400) {
        return res.status(400).send(err.message)
    }

    console.error(err)
    res.status(500).send('Error interno del servidor.')
})


//PA Q SE ACTIVE

app.listen(process.env.PORT || 3000,() => {
    console.log("server activo")
})
