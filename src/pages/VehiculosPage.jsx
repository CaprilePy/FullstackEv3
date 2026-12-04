import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Table } from 'react-bootstrap';
import { sucursalService, vehiculoService } from '../api/entidadService';

const estadoInicial = {
  patente: '',
  marca: '',
  modelo: '',
  anio: 2025,
  tarifaDiaria: '',
  sucursalId: '',
};

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [form, setForm] = useState(estadoInicial);
  const [error, setError] = useState('');

  const cargarTodo = async () => {
    try {
      setError('');
      const [dataVehiculos, dataSucursales] = await Promise.all([
        vehiculoService.listar(),
        sucursalService.listar(),
      ]);
      setVehiculos(Array.isArray(dataVehiculos) ? dataVehiculos : []);
      setSucursales(Array.isArray(dataSucursales) ? dataSucursales : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al cargar vehículos.');
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await vehiculoService.crear({
        patente: form.patente,
        marca: form.marca,
        modelo: form.modelo,
        anio: Number(form.anio),
        tarifaDiaria: Number(form.tarifaDiaria),
        sucursal: { id: Number(form.sucursalId) },
      });
      setForm(estadoInicial);
      await cargarTodo();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al registrar vehículo.');
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await vehiculoService.eliminar(id);
      await cargarTodo();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al eliminar vehículo.');
    }
  };

  return (
    <div>
      <h2 className="mb-3">Flota Vehicular</h2>
      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}
      <Card className="mb-4 p-3">
        <Form onSubmit={handleSubmit}>
          <Form.Control className="mb-2" name="patente" placeholder="Patente (ej. GG-GD-67)" value={form.patente} onChange={handleChange} required />
          <Form.Control className="mb-2" name="marca" placeholder="Marca" value={form.marca} onChange={handleChange} required />
          <Form.Control className="mb-2" name="modelo" placeholder="Modelo" value={form.modelo} onChange={handleChange} required />
          <Form.Control className="mb-2" type="number" name="anio" placeholder="Año" value={form.anio} onChange={handleChange} required />
          <Form.Control className="mb-2" type="number" name="tarifaDiaria" placeholder="Tarifa diaria" value={form.tarifaDiaria} onChange={handleChange} required />
          <Form.Select className="mb-2" name="sucursalId" value={form.sucursalId} onChange={handleChange} required>
            <option value="">Selecciona sucursal</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre} ({s.ciudad})
              </option>
            ))}
          </Form.Select>
          <Button type="submit" variant="primary">
            Registrar vehículo
          </Button>
        </Form>
      </Card>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Patente</th>
            <th>Marca / Modelo</th>
            <th>Sucursal</th>
            <th>Tarifa/Día</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {vehiculos.map((v) => (
            <tr key={v.id}>
              <td>{v.id}</td>
              <td>{v.patente}</td>
              <td>{`${v.marca || ''} ${v.modelo || ''}`.trim()}</td>
              <td>{v.sucursal?.nombre || v.sucursal?.id || '-'}</td>
              <td>{v.tarifaDiaria ?? v.precioDia ?? '-'}</td>
              <td>
                <Button size="sm" variant="danger" onClick={() => handleEliminar(v.id)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}