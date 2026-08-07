import express from "express";
import cors from "cors";
import connectDB from "../../db.js";
import userRoutes from "../../user/index.js";

const app = express();
const PORT = process.env.USER_SERVICE_PORT || 5001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:4200" }));
app.use(express.json());
app.use(userRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`User service is running on http://localhost:${PORT}`);
  });
});