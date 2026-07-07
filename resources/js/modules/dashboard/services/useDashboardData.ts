import { useReducer, useEffect, useRef } from "react";
import {
  fetchSummary,
  fetchMonthlyRevenue,
  fetchCollectionEfficiency,
} from "./dashboardService";
import type { DashboardSummary, MonthlyRevenue, CollectionEfficiency } from "./types";

interface DashboardData {
  summary: DashboardSummary | null;
  monthlyRevenue: MonthlyRevenue[];
  collectionEfficiency: CollectionEfficiency | null;
}

type State = DashboardData & { loading: boolean; error: string | null };

type Action =
  | { type: "loading" }
  | { type: "success"; payload: DashboardData }
  | { type: "error"; error: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: null };
    case "success":
      return { ...action.payload, loading: false, error: null };
    case "error":
      return { ...state, loading: false, error: action.error };
  }
}

const cache = new Map<string, State>();

export function useDashboardData(period?: string) {
  const key = period ?? "__default__";
  const [state, dispatch] = useReducer(reducer, cache.get(key) ?? {
    summary: null,
    monthlyRevenue: [],
    collectionEfficiency: null,
    loading: true,
    error: null,
  });
  const fetchedRef = useRef(key);

  useEffect(() => {
    if (fetchedRef.current === key && cache.has(key)) return;
    fetchedRef.current = key;

    let cancelled = false;
    dispatch({ type: "loading" });

    Promise.all([
      fetchSummary(period),
      fetchMonthlyRevenue(period),
      fetchCollectionEfficiency(period),
    ])
      .then(([summary, monthlyRevenue, collectionEfficiency]) => {
        if (!cancelled) {
          const payload = { summary, monthlyRevenue, collectionEfficiency };
          cache.set(key, { ...payload, loading: false, error: null });
          dispatch({ type: "success", payload });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const errMsg = err?.response?.data?.message || err?.message || "Failed to load dashboard data";
          cache.set(key, { summary: null, monthlyRevenue: [], collectionEfficiency: null, loading: false, error: errMsg });
          dispatch({ type: "error", error: errMsg });
        }
      });

    return () => { cancelled = true; };
  }, [key, period]);

  return state;
}
