import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export function AppLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8' }}>
      <Sidebar />
      <Header />
      <main style={{ marginLeft: '240px', paddingTop: '56px', minHeight: '100vh' }}>
        <div style={{ padding: '20px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
