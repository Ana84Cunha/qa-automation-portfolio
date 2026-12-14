export const UI_BASE_URL = 'https://front.serverest.dev';

export const API_BASE_URL = 'https://serverest.dev';

export const UI_ROUTES = {
  login: `${UI_BASE_URL}/login`,
  adminHome: `${UI_BASE_URL}/admin/home`,
  nonAdminHome: `${UI_BASE_URL}/home`,
  productRegistration: `${UI_BASE_URL}/admin/cadastrarprodutos`,
  productList: `${UI_BASE_URL}/admin/listarprodutos`,
} as const;