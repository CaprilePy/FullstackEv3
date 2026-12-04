import { useState, useEffect } from 'react';
import { vehiculoService, sucursalService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    patente: '',
    marca: '',
    modelo: '',
    anio: new Date().getFullYear(),
    tarifaDiaria: '',
    sucursalId: '',
  });

  const cargarDatos = async () => {
    try {
      const [listaVehiculos, listaSucursales] = await Promise.all([
        vehiculoService.listar(),
        sucursalService.listar(),
      ]);
      setVehiculos(Array.isArray(listaVehiculos) ? listaVehiculos : []);
      setSucursales(Array.isArray(listaSucursales) ? listaSucursales : []);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        patente: formData.patente,
        marca: formData.marca,
        modelo: formData.modelo,
        anio: Number(formData.anio),
        tarifaDiaria: Number(formData.tarifaDiaria),
        estado: 'DISPONIBLE',
        sucursal: { id: Number(formData.sucursalId) },
      };

      await vehiculoService.crear(payload);
      setFormData({
        patente: '',
        marca: '',
        modelo: '',
        anio: new Date().getFullYear(),
        tarifaDiaria: '',
        sucursalId: '',
      });
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>CU-03: Flota Vehicular</h2>

      {error && <AlertaError mensaje={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <h5>Registrar Nuevo Vehículo</h5>
        <div className="row g-3">
          <div className="col-md-2">
            <input
              type="text"
              name="patente"
              placeholder="Patente"
              className="form-control"
              value={formData.patente}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              name="marca"
              placeholder="Marca"
              className="form-control"
              value={formData.marca}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              name="modelo"
              placeholder="Modelo"
              className="form-control"
              value={formData.modelo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="number"
              name="tarifaDiaria"
              placeholder="Tarifa Diaria ($)"
              className="form-control"
              value={formData.tarifaDiaria}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-2">
            <select
              name="sucursalId"
              className="form-select"
              value={formData.sucursalId}
              onChange={handleChange}
              required
            >
              <option value="">Sucursal...</option>
              {sucursales.map((suc) => (
                <option key={suc.id} value={suc.id}>
                  {suc.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-primary w-100">
              Guardar
            </button>
          </div>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Patente</th>
            <th>Vehículo</th>
            <th>Tarifa Diaria</th>
            <th>Sucursal</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {vehiculos.map((v) => (
            <tr key={v.id}>
              <td>{v.id}</td>
              <td>{v.patente}</td>
              <td>{v.marca} {v.modelo}</td>
              <td>${v.tarifaDiaria}</td>
              <td>{v.sucursal?.nombre || 'Sin asignar'}</td>
              <td>
                <span className={`badge ${v.estado === 'DISPONIBLE' ? 'bg-success' : 'bg-warning text-dark'}`}>
                  {v.estado}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}