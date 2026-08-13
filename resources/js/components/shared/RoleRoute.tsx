import { Navigate } from 'react-router-dom'
import { useAppSelector } from '@/hooks'
import { getRedirectPath } from '@/store/authSlice'

interface RoleRouteProps {
  children: React.ReactNode
  allowedRoles: string[]
  loginPath?: string
}

export function RoleRoute({ children, allowedRoles, loginPath = '/login' }: RoleRouteProps) {
  const { token, user } = useAppSelector((s) => s.auth)

  if (!token || !user) {
    return <Navigate to={loginPath} replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRedirectPath(user.role)} replace />
  }

  return <>{children}</>
}
