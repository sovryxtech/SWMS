import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '@/store'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

export { useQuery, invalidateCache, invalidateCachePrefix } from './useQuery'
export { useOnlineStatus } from './useOnlineStatus'
export { useNepali } from './useNepali'
