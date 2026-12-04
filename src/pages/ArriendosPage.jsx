import { useState, useEffect } from 'react';
import {
  arriendoService,
  vehiculoService,
  clienteService,
} from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function ArriendosPage() {
  const [arriendos, setArriendos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    clienteId: '',
    vehiculoId: '',
    fechaInicio: '',
    fechaFin: '',
    diasArriendo: '',
  });

  const cargarDatos = async () => {
    try {
      const [listaArriendos, listaVehiculos, listaClientes] = await Promise.all([
        arriendoService.listar(),
        vehiculoService.listar(),
        clienteService.listar(),
      ]);
      setArriendos(Array.isArray(listaArriendos) ? listaArriendos : []);
      setVehiculos(Array.isArray(listaVehiculos) ? listaVehiculos : []);
      setClientes(Array.isArray(listaClientes) ? listaClientes : []);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const actualizado = { ...formData, [name]: value };

    // Calcula automáticamente diasArriendo cuando cambian fechaInicio o fechaFin
    if ((name === 'fechaInicio' || name === 'fechaFin') && actualizado.fechaInicio && actualizado.fechaFin) {
      const inicio = new Date(actualizado.fechaInicio);
      const fin = new Date(actualizado.fechaFin);
      const diffDias = Math.round((fin - inicio) / (1000 * 60 * 60 * 24));
      actualizado.diasArriendo = diffDias > 0 ? diffDias : 1;
    }

    setFormData(actualizado);
  };

  // Helper para mostrar el nombre del cliente sin importar cómo se llame el campo en Java
  const obtenerNombreCliente = (c) => {
    if (!c) return 'Sin cliente';
    return (
      c.nombreCompleto ||
      c.nombre ||
      (c.nombres ? `${c.nombres} ${c.apellidos || ''}`.trim() : null) ||
      `Cliente #${c.id}`
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        cliente: { id: Number(formData.clienteId) },
        vehiculo: { id: Number(formData.vehiculoId) },
        fechaInicio: formData.fechaInicio,
        fechaFin: formData.fechaFin,
        diasArriendo: Number(formData.diasArriendo),
      };

      await arriendoService.crear(payload);
      setFormData({
        clienteId: '',
        vehiculoId: '',
        fechaInicio: '',
        fechaFin: '',
        diasArriendo: '',
      });
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>CU-04: Contratos de Arriendo</h2>

      {error && <AlertaError mensaje={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <h5>Nuevo Contrato de Arriendo</h5>
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Conductor</label>
            <select
              name="clienteId"
              className="form-select"
              value={formData.clienteId}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione Conductor...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {obtenerNombreCliente(c)} {c.rut || c.numeroLicencia || c.licencia ? `(${c.rut || c.numeroLicencia || c.licencia})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Vehículo</label>
            <select
              name="vehiculoId"
              className="form-select"
              value={formData.vehiculoId}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione Vehículo...</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.patente} - {v.marca} ({v.estado})
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label">Fecha Inicio</label>
            <input
              type="date"
              name="fechaInicio"
              className="form-control"
              value={formData.fechaInicio}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2">
            <label className="form-label">Fecha Fin</label>
            <input
              type="date"
              name="fechaFin"
              className="form-control"
              value={formData.fechaFin}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-1">
            <label className="form-label">Días</label>
            <input
              type="number"
              name="diasArriendo"
              min="1"
              className="form-control"
              value={formData.diasArriendo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-1 d-flex align-items-end">
            <button type="submit" className="btn btn-success w-100">
              Arrendar
            </button>
          </div>
        </div>
      </form>

      <table className="table table-bordered">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Vehículo</th>
            <th>Inicio</th>
            <th>Fin</th>
            <th>Días</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {arriendos.map((a) => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{obtenerNombreCliente(a.cliente)}</td>
              <td>{a.vehiculo?.patente} - {a.vehiculo?.marca}</td>
              <td>{a.fechaInicio}</td>
              <td>{a.fechaFin}</td>
              <td>{a.diasArriendo}</td>
              <td className="fw-bold">${a.total || a.montoTotal}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}