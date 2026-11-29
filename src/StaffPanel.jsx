import React, { useEffect, useState } from 'react';
import { privateApi, publicApi } from './api';
import { formatPrice } from './data';
import { SalesChart } from './SalesChart';

export function OrderHistory({ customer = false, editable = false, onOrderChange }) {
  const [orders, setOrders] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const root = customer ? '/mis-ordenes' : '/ordenes';

  useEffect(() => {
    let active = true;
    privateApi(root).then(result => { if (active) setOrders(result); })
      .catch(problem => { if (active) setError(problem.message); });
    return () => { active = false; };
  }, [root]);

  async function show(id) {
    setError('');
    try { setDetail(await privateApi(`${root}/${id}`)); }
    catch (problem) { setError(problem.message); }
  }

  async function update(id, status) {
    setBusy(true); setError('');
    try {
      const saved = await privateApi(`/ordenes/${id}`, { method: 'PATCH', body: { status } });
      setOrders(current => current.map(order => order.id === id ? saved : order));
      setDetail(current => current?.id === id ? saved : current);
      await onOrderChange?.();
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }

  return <section className="mt-4">
    <h2>{customer ? 'Mis compras' : 'Pedidos'}</h2>
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    {!orders && !error && <p role="status">Cargando pedidos…</p>}
    {orders?.length === 0 && <p>Todavía no hay pedidos.</p>}
    {!!orders?.length && <div className="table-responsive"><table className="table align-middle">
      <thead><tr><th>Pedido</th><th>Fecha</th><th>Comprador</th><th>Total</th><th>Estado</th><th>Detalle</th>{editable && <th>Acciones</th>}</tr></thead>
      <tbody>{orders.map(order => <tr key={order.id}>
        <td>{order.id}</td><td>{new Date(order.createdAt).toLocaleString('es-CL')}</td>
        <td>{order.name}</td><td>{formatPrice(order.total)}</td><td>{order.status}</td>
        <td><button className="btn btn-sm btn-outline-dark" onClick={() => show(order.id)}>Ver detalle</button></td>
        {editable && <td>{order.status === 'aprobado' && <>
          <button disabled={busy} className="btn btn-sm btn-outline-dark me-2" onClick={() => update(order.id, 'cancelado')}>Cancelar</button>
          <button disabled={busy} className="btn btn-sm btn-outline-dark" onClick={() => update(order.id, 'reembolsado')}>Registrar devolución simulada</button>
        </>}</td>}
      </tr>)}</tbody>
    </table></div>}
    {detail && <div className="form-panel mt-3">
      <h3 className="h5">Detalle del pedido {detail.id}</h3>
      <p>{detail.address}, {detail.commune}, {detail.region} · {detail.delivery}</p>
      <ul>{detail.items.map(item => <li key={item.id}>{item.title} × {item.quantity} · {formatPrice(item.unitPrice)} por unidad</li>)}</ul>
      <button className="btn btn-outline-secondary" onClick={() => setDetail(null)}>Cerrar detalle</button>
    </div>}
  </section>;
}

const blank = { title: '', author: '', publisher: '', price: '', offer: '', image: '', description: '', category: '' };
const fields = [
  ['title', 'Título', 150], ['author', 'Autor', 150], ['publisher', 'Editorial', 150],
  ['price', 'Precio CLP'], ['offer', 'Precio de oferta CLP'], ['image', 'Ruta de imagen', 512],
  ['description', 'Descripción', 4000]
];

export function StaffPanel({ books, role, onDetail, onCatalogChange }) {
  const admin = role === 'admin';
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!admin) return undefined;
    let active = true;
    Promise.all([publicApi('/categorias'), privateApi('/usuarios'), privateApi('/reportes/ventas')])
      .then(([c, u, r]) => { if (active) { setCategories(c); setUsers(u); setReport(r); } })
      .catch(problem => { if (active) setError(problem.message); });
    return () => { active = false; };
  }, [admin]);

  async function save(event) {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      await privateApi(editing ? `/libros/${editing}` : '/libros', {
        method: editing ? 'PUT' : 'POST',
        body: { ...form, price: Number(form.price), offer: Number(form.offer), image: form.image.trim() || '/img/odisea.svg' }
      });
      setEditing(null); setForm(blank);
      await onCatalogChange();
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }

  async function remove(book) {
    if (!window.confirm(`¿Retirar «${book.title}» del catálogo?`)) return;
    setError(''); setBusy(true);
    try {
      await privateApi(`/libros/${book.id}`, { method: 'DELETE' });
      if (editing === book.id) { setEditing(null); setForm(blank); }
      await onCatalogChange();
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }

  return <main className="container section-space">
    <h1>{admin ? 'Administración' : 'Panel vendedor'}</h1>
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    {admin && <form className="form-panel my-4" onSubmit={save}>
      <h2>{editing ? 'Editar libro' : 'Agregar libro'}</h2>
      <div className="row g-3">
        {fields.map(([name, label, length]) => <label className="col-md-6" key={name}>
          {label}
          <input className="form-control" type={length ? 'text' : 'number'} min={name === 'price' ? 1 : 0}
            maxLength={length} required={!['offer', 'image'].includes(name)} value={form[name]}
            onChange={event => setForm({ ...form, [name]: event.target.value })} />
        </label>)}
        <label className="col-md-6">Categoría<select className="form-select" required value={form.category}
          onChange={event => setForm({ ...form, category: event.target.value })}>
          <option value="">Seleccionar</option>{categories.map(category => <option key={category.id}>{category.name}</option>)}
        </select></label>
      </div>
      <button className="btn btn-primary mt-3 me-2" disabled={busy}>Guardar libro</button>
      {editing && <button type="button" className="btn btn-outline-secondary mt-3"
        onClick={() => { setEditing(null); setForm(blank); }}>Cancelar edición</button>}
    </form>}
    <h2 className="mt-4">Catálogo</h2>
    <div className="table-responsive"><table className="table align-middle">
      <thead><tr><th>Título</th><th>Autor</th><th>Detalle</th>{admin && <th>Acciones</th>}</tr></thead>
      <tbody>{books.map(book => <tr key={book.id}>
        <td>{book.title}</td><td>{book.author}</td><td><button className="btn btn-sm btn-outline-dark" onClick={() => onDetail(book)}>Ver libro</button></td>
        {admin && <td><button className="btn btn-sm btn-outline-dark me-2" disabled={busy}
          onClick={() => { setEditing(book.id); setForm({ ...book, offer: book.offer || '' }); window.scrollTo(0, 0); }}>Editar</button>
          <button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => remove(book)}>Eliminar</button></td>}
      </tr>)}</tbody>
    </table></div>
    <OrderHistory editable={admin} onOrderChange={admin ? async () => setReport(await privateApi('/reportes/ventas')) : undefined} />
    {admin && <section className="mt-4"><h2>Usuarios registrados</h2>
      <ul>{users.map(user => <li key={user.id}>{user.name} · {user.email} · {user.role.toLowerCase()}</li>)}</ul>
    </section>}
    {admin && report && <section className="mt-4"><h2>Ventas aprobadas</h2>
      <p>Montos en pesos chilenos. Solo se incluyen pedidos aprobados; las cancelaciones y devoluciones se excluyen.</p>
      <div className="row g-3">
        <div className="col-12 col-lg-6"><SalesChart title="Ventas por mes" points={report.byMonth} monthly /></div>
        <div className="col-12 col-lg-6"><SalesChart title="Ventas por categoría" points={report.byCategory} /></div>
      </div>
    </section>}
  </main>;
}
