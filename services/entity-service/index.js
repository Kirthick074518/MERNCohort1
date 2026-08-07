import express from "express";
import cors from "cors";
import connectDB from "../../db.js";
import entityRoutes from "../../blog/index.js";

const app = express();
const PORT = process.env.ENTITY_SERVICE_PORT || 5003;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:4200" }));
app.use(express.json());
app.use(entityRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Entity service is running on http://localhost:${PORT}`);
  });
});