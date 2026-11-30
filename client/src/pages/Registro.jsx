import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import "../components/ContactForm.css";

export default function Registro() {
  const [form, setForm] = useState({ nombre: "", email: "", password: "" }); 
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
  const res = await fetch(`${API_URL}/api/auth/register`, {       
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo iniciar sesión");
      login(data.token, data.usuario);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <form className="contact-form contact-form--auth" onSubmit={handleSubmit}>
      <h1>Crear cuenta</h1>
      {error && <p className="contact-form__error" role="alert">{error}</p>}
      <label className="contact-form__field">
        Nombre
        <input type="text" name="nombre" value={form.nombre} onChange={handleChange} required />
      </label>
      <label className="contact-form__field">
        Email
        <input type="email" name="email" value={form.email} onChange={handleChange} required />
      </label>
      <label className="contact-form__field">
        Contraseña
        <input type="password" name="password" value={form.password} onChange={handleChange} required />
      </label>
      <button type="submit" disabled={cargando}>
        {cargando ? "Creando cuenta..." : "Registrarme"}
      </button>
      <p>
        ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
      </p>
    </form>
  );
}
