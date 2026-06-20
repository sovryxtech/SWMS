import { Outlet } from 'react-router-dom'

export function ReportsLayout() {
  return (
    <div className="min-h-[calc(100vh-64px)]">
      <Outlet />
    </div>
  )
}
