import express from "express";
import { crearAuthHandlers } from "../controllers/auth.js";

const router = express.Router();
const { register, login } = crearAuthHandlers();

router.post("/register", register);
router.post("/login", login);

export default router;
