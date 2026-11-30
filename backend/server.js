import express from "express";
import apiRouter from './routes/api.js'

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());
// app.use(express.static('.')) pour l'instant pas utiliser car nécessite le frontend et grosse faille de sécurité si mal géré , pas touche houssam kebab, tu parles mal hyn 
//ta tête de mangue là
app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ method: req.method, up: true, uptime: new Date(Date.now()) });
});

app.use("/api", apiRouter);

app.listen(PORT,  () => {
  console.log("Server is listening");
});