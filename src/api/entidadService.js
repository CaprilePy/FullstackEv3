import apiClient from './axiosConfig';

export const crearServicioCrud = (recurso) => ({
  listar: async () => {
    const { data } = await apiClient.get(`/${recurso}`);
    return data;
  },
  obtenerPorId: async (id) => {
    const { data } = await apiClient.get(`/${recurso}/${id}`);
    return data;
  },
  crear: async (payload) => {
    const { data } = await apiClient.post(`/${recurso}`, payload);
    return data;
  },
  actualizar: async (id, payload) => {
    const { data } = await apiClient.put(`/${recurso}/${id}`, payload);
    return data;
  },
  eliminar: async (id) => {
    await apiClient.delete(`/${recurso}/${id}`);
  },
});

// Ejemplo instanciado para sucursales (funciona en AndesDrive y Pulso Urbano)
export const sucursalService = crearServicioCrud('sucursales');

export const clienteService = crearServicioCrud('clientes');

// CU-03: Flota Vehicular 
export const vehiculoService = crearServicioCrud('vehiculos');

// CU-04: Contratos de Arriendo
export const arriendoService = crearServicioCrud('arriendos');