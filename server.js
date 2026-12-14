const express = require('express')
const session = require('express-session')
const multer = require('multer')
const fs = require('fs')
const app = express()
const path = require('path')


//PAL GITHUB

if (!fs.existsSync('solicitudes.json')) fs.writeFileSync('solicitudes.json', '[]')
fs.mkdirSync('imagenes-solicitudes', { recursive: true })





app.use(express.json())
app.use(session({
    secret: 'cookiesecreta',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 }
}))


//PA Q SE VEA SOLO EL PUBLIC
app.use(express.static(path.join(__dirname, 'public')))



app.post('/login', (req, res) => {
    const { usuario, contra } = req.body

    if (usuario === 'admin' && contra === '1234') {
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
        const extension = path.extname(file.originalname)
        const contador = fs.readdirSync('imagenes-solicitudes').length
        cb(null, 'solicitud'+ contador + extension);
    }
});




const upload = multer({ storage: storage });




app.post('/subir', upload.single('image'), (req, res) => {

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



//PA Q SE ACTIVE

app.listen(3000,() => {
    console.log("server activo")
})
