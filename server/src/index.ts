import "dotenv/config";
import app from "./app";
import rootRouter from "./routes";
import router from "./routes/packageRoutes";
import packageRoutes from "./routes/packageRoutes.js";


const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

app.use("/api", rootRouter);
router.use("/packages", packageRoutes);