const express = require('express')
const multer = require('multer')
const fs = require('fs')
const app = express()
const path = require('path')

if (!fs.existsSync('solicitudes.json')) fs.writeFileSync('solicitudes.json', '[]')
fs.mkdirSync('imagenes-solicitudes', { recursive: true })

app.use(express.static(path.join(__dirname, 'public')))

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

    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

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



app.listen(3000,() => {
    console.log("server activo")
})