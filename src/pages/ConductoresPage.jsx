import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Table } from 'react-bootstrap';
import { clienteService } from '../api/entidadService';

const estadoInicial = {
  nombreCompleto: '',
  licenciaConducir: '',
  email: '',
  telefono: '',
};

export default function ConductoresPage() {
  const [conductores, setConductores] = useState([]);
  const [form, setForm] = useState(estadoInicial);
  const [error, setError] = useState('');

  const cargarConductores = async () => {
    try {
      setError('');
      const data = await clienteService.listar();
      setConductores(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar conductores.');
    }
  };

  useEffect(() => {
    cargarConductores();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await clienteService.crear(form);
      setForm(estadoInicial);
      await cargarConductores();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar conductor.');
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await clienteService.eliminar(id);
      await cargarConductores();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el registro.');
    }
  };

  return (
    <>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="mb-4 p-3">
        <Form onSubmit={handleSubmit}>
          <Form.Control className="mb-2" name="nombreCompleto" placeholder="Nombre completo" value={form.nombreCompleto} onChange={handleChange} required />
          <Form.Control className="mb-2" name="licenciaConducir" placeholder="Licencia de conducir" value={form.licenciaConducir} onChange={handleChange} required />
          <Form.Control className="mb-2" name="email" placeholder="Correo" value={form.email} onChange={handleChange} required />
          <Form.Control className="mb-2" name="telefono" placeholder="Teléfono" value={form.telefono} onChange={handleChange} required />
          <Button type="submit" variant="success">Guardar</Button>
        </Form>
      </Card>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Licencia</th>
            <th>Teléfono</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {conductores.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nombreCompleto}</td>
              <td>{c.licenciaConducir}</td>
              <td>{c.telefono}</td>
              <td>
                <Button size="sm" variant="danger" onClick={() => handleEliminar(c.id)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}