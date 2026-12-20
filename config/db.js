import mongoose from "mongoose";
import dotenv from "dotenv";
import "../models/Vacantes.js";

dotenv.config({ path: "variables.env", quiet: true });

mongoose.set("sanitizeFilter", true);

mongoose
  .connect(process.env.DATABASE)
  .then(() => console.log("MongoDB conectado"))
  .catch((error) =>
    console.error("Error al conectar a MongoDB:", error.message),
  );

mongoose.connection.on("error", (error) => {
  console.error(error);
});

export default mongoose;
