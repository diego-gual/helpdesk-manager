const express = require('express')
const multer = require('multer')
const fs = require('fs')
const app = express()

const storage = multer.diskStorage({
    destination: 'imagenes-solicitudes/',
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });




app.post('/subir', upload.single('image'), (req, res) => {

    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const solicitudes = JSON.parse(
        fs.readFileSync('solicitudes.json', 'utf8')
    );

    const nuevaSolicitud = {
        descripcion: req.body.description,
        archivo: req.file.originalname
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