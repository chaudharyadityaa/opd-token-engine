const express = require("express");
const tokenRoutes = require("./routes/tokenRoutes");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "OPD Token Engine Server is running 🚀",
  });
});


app.use("/api", tokenRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`OPD Token Engine running on port ${PORT}`);
});



