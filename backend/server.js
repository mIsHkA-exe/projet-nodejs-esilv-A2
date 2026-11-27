import express from "express";
import dotenv from 'dotenv';
import apiRouter from "./routes/api.js";
dotenv.config({path : "../.env"});

const PORT= process.env.DB_PORT || 3000;

const app= express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ method: req.method, up: true, uptime: new Date(Date.now()) });
});

app.use("/api", apiRouter);

app.listen(PORT, () => {
  console.log("Server is listening");
});