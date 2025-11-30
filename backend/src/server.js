import app from "./app.js";
import { connectDB } from "./libs/db.js";

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (err) {
  console.error("Failed to start:", err);
  process.exit(1);
}
