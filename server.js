const express = require("express");
const bodyParser = require("body-parser");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

/* CONFIGURAÇÃO EJS */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* MIDDLEWARES */
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/public", express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ARQUIVO DE PEDIDOS */
const pedidosFile = path.join(__dirname, "pedidos.json");
if (!fs.existsSync(pedidosFile)) {
  fs.writeFileSync(pedidosFile, "[]");
}

/* CONFIGURAÇÃO DE UPLOAD */
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

/* ROTAS */
app.get("/", (req, res) => {
  res.render("index");
});

app.post("/pedido", upload.single("comprovativo"), (req, res) => {
  const { nome, telefone, pacote } = req.body;
  const comprovativo = req.file ? req.file.filename : "";

  const pedidos = JSON.parse(fs.readFileSync(pedidosFile));
  pedidos.push({ nome, telefone, pacote, comprovativo });

  fs.writeFileSync(pedidosFile, JSON.stringify(pedidos, null, 2));
  res.redirect("/");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", (req, res) => {
  const { user, pass } = req.body;
  if (user === "admin" && pass === "1234") {
    res.redirect("/admin");
  } else {
    res.send("Login inválido");
  }
});

app.get("/admin", (req, res) => {
  const pedidos = JSON.parse(fs.readFileSync(pedidosFile));
  res.render("admin", { pedidos });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
