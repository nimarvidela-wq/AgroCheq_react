import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rutaUsuarios = path.join(__dirname, '../../data/usuarios.json');

const leerUsuarios = async () => {
  try {
    const data = await fs.readFile(rutaUsuarios, 'utf-8');
    return JSON.parse(data);
  } catch {
    await fs.mkdir(path.dirname(rutaUsuarios), { recursive: true });
    await fs.writeFile(rutaUsuarios, '[]', 'utf-8');
    return [];
  }
};

const guardarUsuarios = async (usuarios) => {
  await fs.writeFile(rutaUsuarios, JSON.stringify(usuarios, null, 2), 'utf-8');
};

export const registrarUsuario = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Completá nombre, correo y contraseña' });
    }

    const usuarios = await leerUsuarios();
    const emailNormalizado = email.trim().toLowerCase();

    if (usuarios.some((u) => u.email === emailNormalizado)) {
      return res.status(400).json({ error: 'Ese correo ya está registrado' });
    }

    const nuevoUsuario = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      email: emailNormalizado,
      password
    };

    usuarios.push(nuevoUsuario);
    await guardarUsuarios(usuarios);

    res.status(201).json({
      id: nuevoUsuario.id,
      nombre: nuevoUsuario.nombre,
      email: nuevoUsuario.email
    });
  } catch (error) {
    next(error);
  }
};

export const iniciarSesion = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Ingresá correo y contraseña' });
    }

    const usuarios = await leerUsuarios();
    const usuario = usuarios.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    );

    if (!usuario) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    res.json({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email
    });
  } catch (error) {
    next(error);
  }
};

export const recuperarPassword = async (req, res, next) => {
  try {
    const { email, nuevaPassword } = req.body;
    if (!email || !nuevaPassword) {
      return res.status(400).json({ error: 'Ingresá tu correo y la nueva contraseña' });
    }

    const usuarios = await leerUsuarios();
    const indice = usuarios.findIndex((u) => u.email === email.trim().toLowerCase());

    if (indice === -1) {
      return res.status(404).json({ error: 'No existe una cuenta con ese correo' });
    }

    usuarios[indice].password = nuevaPassword;
    await guardarUsuarios(usuarios);

    res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (error) {
    next(error);
  }
};