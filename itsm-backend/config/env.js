import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Garante que lê o .env da raiz do backend independente de onde é chamado
dotenv.config({ path: path.resolve(__dirname, "../.env") });
