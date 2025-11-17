import React, { useState } from "react";
import CryptoJS from 'crypto-js';


const LoginForm = ({ onLogin }) => {
  const [loginUser, setLoginUser] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!loginUser || !loginPassword) {
      alert("Ingresa usuario y contraseña");
      return;
    }

    setIsLoading(true);

    const secretKey = 'clave-secreta-256bits';

const encrypt = (text) => {
  return CryptoJS.AES.encrypt(text, secretKey).toString();
};

const encryptedUser = encrypt(loginUser);
const encryptedPassword = encrypt(loginPassword);


    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          encryptedUser,
          encryptedPassword
        }),
      });

      const data = await response.json();

      if (data.token) {
        onLogin({ token: data.token, user: loginUser });
        return;
      }

      alert("Error en login: " + (data.error || "Credenciales inválidas"));
    } catch (err) {
      alert("Error de conexión: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-4 shadow-sm mb-4">
      <div className="mb-3">
        <label className="form-label">Usuario:</label>
        <input
          type="text"
          className="form-control"
          value={loginUser}
          onChange={(e) => setLoginUser(e.target.value)}
          placeholder="ej: admin"
          disabled={isLoading}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Contraseña:</label>
        <input
          type="password"
          className="form-control"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          placeholder="ej: admin123"
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary w-100 mb-3"
        disabled={isLoading}
      >
        {isLoading ? "Conectando..." : "Iniciar sesión"}
      </button>

      <div className="alert alert-secondary small">
        <strong>Usuarios de prueba:</strong>
        <br />
        admin / admin123 • usuario1 / pass123 • test / test
      </div>
    </form>
  );
};

export default LoginForm;
