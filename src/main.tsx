import { createRoot } from 'react-dom/client'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import './styles.css'

root.render(
  <AuthProvider>
    <App />
  </AuthProvider>
)