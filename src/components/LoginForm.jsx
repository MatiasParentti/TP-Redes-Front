import React, { useState } from 'react'

const LoginForm = ({ onLogin }) => {
  const [loginUser, setLoginUser] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!loginUser || !loginPassword) {
      alert("Ingresa usuario y contraseña")
      return
    }

    setIsLoading(true)
    
    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: loginUser, password: loginPassword }),
      })
      
      const data = await response.json()
      
      if (data.token) {
        onLogin({ token: data.token, user: loginUser })
      } else {
        alert("Error en login: " + (data.error || "Credenciales inválidas"))
      }
    } catch (e) {
      alert("Error de conexión: " + e.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <div className="login-field">
        <label>Usuario: </label>
        <input 
          type="text" 
          value={loginUser}
          onChange={(e) => setLoginUser(e.target.value)}
          placeholder="ej: admin" 
          disabled={isLoading}
        />
      </div>
      <div className="login-field">
        <label>Contraseña: </label>
        <input 
          type="password" 
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          placeholder="ej: admin123" 
          disabled={isLoading}
        />
      </div>
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Conectando...' : 'Iniciar sesión'}
      </button>
      
      <div className="test-users-info">
        <strong>Usuarios de prueba:</strong><br />
        admin / admin123 • usuario1 / pass123 • test / test
      </div>
    </form>
  )
}

export default LoginForm