import { Router } from 'express';
import {
  registrarUsuario,
  iniciarSesion,
  recuperarPassword
} from '../controllers/authController.js';

const router = Router();

router.post('/registro', registrarUsuario);
router.post('/login', iniciarSesion);
router.post('/recuperar', recuperarPassword);

export default router;