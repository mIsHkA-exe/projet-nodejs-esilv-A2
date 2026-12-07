import express from "express";
import apiRouter from "./routes/api.js";
import cors from "cors";

const PORT = process.env.PORT || 3000;
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
// app.use(express.static('.')) pour l'instant pas utiliser car nécessite le frontend et grosse faille de sécurité si mal géré , pas touche houssam kebab, tu parles mal hyn
//ta tête de mangue là




app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ method: req.method, up: true, uptime: new Date(Date.now()) });
});

app.use("/api", apiRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "JSON invalide" });
  console.error(err);
  res.status(500).json({ message: "Erreur serveur" });
});


app.listen(PORT, () => {
  console.log("Server is listening");
});
