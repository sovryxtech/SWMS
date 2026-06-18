export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    profile: "/auth/profile",
  },
  citizen: {
    lookup: "/citizen/lookup",
    bills: "/citizen/bills",
    complaints: "/citizen/complaints",
  },
  dashboard: {
    summary: "/dashboard/summary",
    monthlyRevenue: "/dashboard/monthly-revenue",
    recentBills: "/dashboard/recent-bills",
    collectionEfficiency: "/dashboard/collection-efficiency",
  },
  consumers: {
    list: "/consumers",
    stats: "/consumers/stats",
    search: "/consumers-search",
  },
  bills: {
    list: "/bills",
    generate: "/bills/generate",
    overdue: "/bills-overdue",
  },
  payments: {
    list: "/payments",
    process: "/payments/process",
  },
  meterReadings: {
    list: "/meter-readings",
    create: "/meter-readings",
    sync: "/meter-readings/sync",
  },
  complaints: {
    list: "/complaints",
    assign: (id: number) => `/complaints/${id}/assign`,
    resolve: (id: number) => `/complaints/${id}/resolve`,
    close: (id: number) => `/complaints/${id}/close`,
  },
  employees: {
    list: "/employees",
    create: "/employees",
    update: (id: number) => `/employees/${id}`,
  },
  inventory: {
    list: "/inventory",
    assets: "/assets",
  },
  gis: {
    mapData: "/map-data",
    updateLocation: (id: number) => `/consumers/${id}/location`,
  },
  settings: {
    list: "/settings",
    item: (id: number) => `/settings/${id}`,
    byKey: (key: string) => `/settings/key/${key}`,
  },
  reports: {
    dailyCollection: "/reports/daily-collection",
    monthlyRevenue: "/reports/monthly-revenue",
    outstanding: "/reports/outstanding",
    consumers: "/reports/consumers",
    complaints: "/reports/complaints",
  },
} as const;
