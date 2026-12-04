import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Table } from 'react-bootstrap';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';

const estadoInicial = {
  clienteId: '',
  vehiculoId: '',
  dias: 1,
};

export default function ArriendosPage() {
  const [arriendos, setArriendos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [form, setForm] = useState(estadoInicial);
  const [error, setError] = useState('');

  const cargarTodo = async () => {
    try {
      setError('');
      const [dataArriendos, dataClientes, dataVehiculos] = await Promise.all([
        arriendoService.listar(),
        clienteService.listar(),
        vehiculoService.listar(),
      ]);
      setArriendos(Array.isArray(dataArriendos) ? dataArriendos : []);
      setClientes(Array.isArray(dataClientes) ? dataClientes : []);
      setVehiculos(Array.isArray(dataVehiculos) ? dataVehiculos : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al cargar datos.');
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
      await arriendoService.crear({
        cliente: { id: Number(form.clienteId) },
        vehiculo: { id: Number(form.vehiculoId) },
        dias: Number(form.dias),
      });
      setForm(estadoInicial);
      await cargarTodo();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al registrar arriendo.');
    }
  };

  return (
    <div>
      <h2 className="mb-3">Contratos de Arriendo</h2>
      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}
      <Card className="mb-4 p-3">
        <Form onSubmit={handleSubmit}>
          <Form.Select className="mb-2" name="clienteId" value={form.clienteId} onChange={handleChange} required>
            <option value="">Selecciona conductor</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombreCompleto || c.nombre || `ID ${c.id}`}
              </option>
            ))}
          </Form.Select>
          <Form.Select className="mb-2" name="vehiculoId" value={form.vehiculoId} onChange={handleChange} required>
            <option value="">Selecciona vehículo</option>
            {vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.patente || v.modelo || `Vehículo #${v.id}`}
              </option>
            ))}
          </Form.Select>
          <Form.Control
            className="mb-2"
            type="number"
            min="1"
            name="dias"
            value={form.dias}
            onChange={handleChange}
            required
          />
          <Button type="submit" variant="primary">
            Registrar arriendo
          </Button>
        </Form>
      </Card>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Conductor</th>
            <th>Vehículo</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {arriendos.map((a) => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.cliente?.nombreCompleto || a.cliente?.id || '-'}</td>
              <td>{a.vehiculo?.patente || a.vehiculo?.id || '-'}</td>
              <td>{a.total ?? a.montoTotal ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}