import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import logo from '../assets/koffie-kawan-logo.jpg'
import { useData } from '../hooks/DataContext'

export default function Login() {
  const { user, login } = useData()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  if (user) return <Navigate to="/" replace />

  const submit = (event) => {
    event.preventDefault()
    if (!username.trim()) return setError('Username wajib diisi.')
    if (!password) return setError('Kata sandi wajib diisi.')
    if (!login(username, password)) return setError('Username atau kata sandi tidak sesuai.')
    navigate('/')
  }
  return <main className="login-page"><section className="login-card">
    <img className="login-logo" src={logo} alt="Koffie Kawan" />
    <form onSubmit={submit} className="login-form" noValidate>
      <label className="form-field"><span>Username</span><input type="email" autoComplete="username" value={username} onChange={(event) => { setUsername(event.target.value); setError('') }} /></label>
      <label className="form-field"><span>Password</span><div className="input-icon"><input type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} /><button type="button" className="password-toggle" onClick={() => setVisible(!visible)} aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}>{visible ? <EyeOff size={22} /> : <Eye size={22} />}</button></div></label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button className="button button-primary button-full" type="submit">Masuk</button>
    </form>
  </section></main>
}
