import React, { useEffect, useMemo, useState } from 'react';
import { auth, privateApi, publicApi } from './api';
import { OrderHistory, StaffPanel } from './StaffPanel';
import { addToCart, cartTotal, data, effectivePrice, formatPrice, updateCartQuantity } from './data';

export function BookCard({ book, onAdd, onDetail }) {
  return <article className="card book-card h-100">
    <img className="card-img-top book-cover" src={book.image} alt={`Portada de ${book.title}`} />
    <div className="card-body d-flex flex-column">
      {book.offer > 0 && <span className="badge offer-badge align-self-start mb-2">Oferta</span>}
      <h3 className="h5 card-title">{book.title}</h3>
      <p className="text-secondary mb-1">{book.author}</p>
      <p className="text-secondary small">{book.category} · {book.publisher}</p>
      <div className="mt-auto price-line">{book.offer > 0 && <del className="text-secondary me-2">{formatPrice(book.price)}</del>}<strong>{formatPrice(effectivePrice(book))}</strong></div>
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-outline-dark flex-fill" onClick={() => onDetail(book)}>Ver detalle</button>
        {onAdd && <button className="btn btn-primary flex-fill" onClick={() => onAdd(book.id)}>Agregar</button>}
      </div>
    </div>
  </article>;
}

export function BookGrid({ books, onAdd, onDetail }) {
  if (!books.length) return <div className="alert alert-light border">No encontramos libros para esa búsqueda.</div>;
  return <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-4">{books.map((book) => <div className="col" key={book.id}><BookCard book={book} onAdd={onAdd} onDetail={onDetail} /></div>)}</div>;
}

function Header({ route, session, cartCount, go, onLogout }) {
  const link = (label, path) => <a className={`nav-link ${route === path ? 'active' : ''}`} href={`#${path}`} onClick={(event) => { event.preventDefault(); go(path); }}>{label}</a>;
  return <header className="site-header sticky-top">
    <nav className="navbar navbar-expand-lg container">
      <a className="navbar-brand" href="#/" onClick={(e) => { e.preventDefault(); go('/'); }}>ZONALIBROS</a>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#siteNav" aria-controls="siteNav" aria-expanded="false" aria-label="Abrir menú"><span className="navbar-toggler-icon" /></button>
      <div className="collapse navbar-collapse" id="siteNav">
        <div className="navbar-nav ms-auto align-items-lg-center">
          {session?.role !== 'vendedor' && <>{link('Inicio', '/')}{link('Categorías', '/categorias')}{link('Ofertas', '/ofertas')}</>}
          {session?.role === 'cliente' && link('Mis compras', '/mis-compras')}
          {session?.role !== 'admin' && session?.role !== 'vendedor' && link(`Carrito (${cartCount})`, '/carrito')}
          {session?.role === 'admin' && link('Administración', '/admin')}
          {session?.role === 'vendedor' && link('Panel vendedor', '/admin')}
          {session ? <><span className="nav-link small text-secondary">{session.name || session.email}</span><button className="btn btn-outline-secondary btn-sm ms-lg-2" onClick={onLogout}>Salir</button></> : link('Ingresar', '/login')}
        </div>
      </div>
    </nav>
  </header>;
}

function Hero({ go }) {
  return <section className="hero-section">
    <div className="container py-5">
      <div className="hero-copy"><span className="eyebrow">Librería de historia y cultura antigua</span>
        <h1>Grandes obras para viajar al mundo antiguo</h1>
        <p>Grecia, Roma, filosofía y epopeyas clásicas reunidas en un catálogo para lectores curiosos.</p>
        <button className="btn btn-light btn-lg" onClick={() => go('/categorias')}>Explorar catálogo</button>
      </div>
    </div>
  </section>;
}

function Home({ books, onAdd, onDetail, go, videoConfig }) {
  const featured = books.slice(0, 4);
  return <><Hero go={go} /><main className="container section-space">
    <div className="section-heading"><div><span className="eyebrow">Selección clásica</span><h2>Libros destacados</h2></div><button className="btn btn-outline-dark" onClick={() => go('/categorias')}>Ver todo</button></div>
    <BookGrid books={featured} onAdd={onAdd} onDetail={onDetail} />
    {videoConfig.visible && videoConfig.ruta && <section className="video-section mt-5"><div><span className="eyebrow">Una mirada al pasado</span><h2>El Coloso de Rodas</h2><p>Recreación visual de una de las siete maravillas del mundo antiguo.</p></div><video controls preload="metadata" src={videoConfig.ruta} aria-label="Video del Coloso de Rodas" /></section>}
  </main></>;
}

export function Catalog({ books, onAdd, onDetail, categoryOnly = false, offersOnly = false }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const categories = [...new Set(books.map((book) => book.category))];
  const visible = useMemo(() => books.filter((book) => (!categoryOnly || category === 'Todas' || book.category === category) && (!offersOnly || book.offer > 0) && `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query.toLowerCase())), [books, categoryOnly, offersOnly, category, query]);
  const title = offersOnly ? 'Ofertas' : categoryOnly ? 'Categorías y catálogo' : 'Todos los libros';
  return <main className="container section-space"><div className="page-heading"><span className="eyebrow">ZONALIBROS</span><h1>{title}</h1><p>Encuentra tu próxima lectura entre nuestras obras clásicas.</p></div>
    <div className="row g-3 mb-4 align-items-end"><div className="col-12 col-md-7"><label htmlFor="searchBooks" className="form-label">Buscar libros</label><input id="searchBooks" className="form-control" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Título, autor o categoría" /></div>
      {categoryOnly && <div className="col-12 col-md-5"><label htmlFor="filterCategory" className="form-label">Categoría</label><select id="filterCategory" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}><option>Todas</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>}
    </div><BookGrid books={visible} onAdd={onAdd} onDetail={onDetail} />
  </main>;
}

function BookModal({ book, onClose, onAdd }) {
  if (!book) return null;
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="bookTitle">
    <button className="btn-close float-end" aria-label="Cerrar detalle" onClick={onClose} /><div className="row g-4"><div className="col-sm-5"><img className="img-fluid rounded" src={book.image} alt={`Portada de ${book.title}`} /></div><div className="col-sm-7"><span className="eyebrow">Ficha del libro</span><h2 id="bookTitle">{book.title}</h2><p>{book.description}</p><p><strong>Autor:</strong> {book.author}<br /><strong>Editorial:</strong> {book.publisher}<br /><strong>Precio:</strong> {formatPrice(effectivePrice(book))}</p>{onAdd && <button className="btn btn-primary" onClick={() => { onAdd(book.id); onClose(); }}>Agregar al carrito</button>}</div></div>
  </section></div>;
}

function Cart({ cart, go, refresh }) {
  const total = cartTotal(cart);
  return <main className="container section-space"><div className="page-heading"><span className="eyebrow">Tu selección</span><h1>Carrito de compras</h1></div>
    {!cart.length ? <div className="empty-state"><h2>Tu carrito está vacío</h2><p>Agrega libros del catálogo para comenzar tu compra.</p><button className="btn btn-primary" onClick={() => go('/categorias')}>Ver catálogo</button></div> : <div className="row g-4"><div className="col-lg-8">{cart.map((item) => <article className="cart-item" key={item.id}><img src={item.image} alt={`Portada de ${item.title}`} /><div className="flex-grow-1"><h2 className="h5">{item.title}</h2><p className="text-secondary mb-1">{item.author} · {formatPrice(effectivePrice(item))}</p><div className="btn-group" aria-label={`Cantidad de ${item.title}`}><button className="btn btn-outline-secondary" aria-label={`Quitar una unidad de ${item.title}`} onClick={() => { updateCartQuantity(item.id, item.quantity - 1); refresh(); }}>−</button><span className="btn btn-outline-secondary disabled">{item.quantity}</span><button className="btn btn-outline-secondary" aria-label={`Agregar una unidad de ${item.title}`} onClick={() => { updateCartQuantity(item.id, item.quantity + 1); refresh(); }}>+</button></div></div><button className="btn btn-link text-danger" onClick={() => { data.saveCart(cart.filter((book) => book.id !== item.id)); refresh(); }}>Eliminar</button></article>)}</div>
      <aside className="col-lg-4"><div className="summary-card"><h2 className="h4">Resumen</h2><div className="d-flex justify-content-between py-3"><span>Total</span><strong>{formatPrice(total)}</strong></div><button className="btn btn-primary w-100" onClick={() => go('/checkout')}>Continuar al pago</button><button className="btn btn-link w-100 mt-2" onClick={() => { data.saveCart([]); refresh(); }}>Vaciar carrito</button></div></aside></div>}
  </main>;
}

export function Checkout({ cart, session, go, refresh, onOrder }) {
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: session?.name || '', email: session?.email || '', address: '', region: '', commune: '', delivery: 'estandar', simulatedResult: 'aprobado' });
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (!cart.length) { setError('Agrega al menos un libro antes de pagar.'); return; }
    setBusy(true); setError('');
    try {
      const order = await privateApi('/ordenes', { method: 'POST', body: {
        name: form.name, address: form.address, region: form.region, commune: form.commune,
        delivery: form.delivery, simulatedResult: form.simulatedResult,
        items: cart.map(item => ({ bookId: item.id, quantity: item.quantity }))
      } });
      if (order.status === 'aprobado') data.saveCart([]);
      onOrder(order); refresh();
      go(order.status === 'aprobado' ? '/compra-exitosa' : '/compra-fallida');
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }
  return <main className="container section-space"><div className="page-heading"><span className="eyebrow">Paso de pago</span><h1>Datos de entrega</h1></div><div className="row g-4"><div className="col-lg-7"><form className="form-panel" onSubmit={submit}>
    <div className="row g-3"><div className="col-md-6"><label className="form-label" htmlFor="buyerName">Nombre completo</label><input className="form-control" id="buyerName" name="name" value={form.name} onChange={update} required maxLength="100" /></div><div className="col-md-6"><label className="form-label" htmlFor="buyerEmail">Correo electrónico</label><input className="form-control" id="buyerEmail" type="email" value={session?.email || ""} readOnly /></div>
      <div className="col-12"><label className="form-label" htmlFor="address">Dirección</label><input className="form-control" id="address" name="address" value={form.address} onChange={update} required maxLength="255" /></div><div className="col-md-6"><label className="form-label" htmlFor="region">Región</label><select className="form-select" id="region" name="region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value, commune: '' })} required><option value="">Seleccionar</option><option>Región Metropolitana</option><option>Valparaíso</option><option>Biobío</option></select></div><div className="col-md-6"><label className="form-label" htmlFor="commune">Comuna</label><select className="form-select" id="commune" name="commune" value={form.commune} onChange={update} required disabled={!form.region}><option value="">Seleccionar</option>{(form.region === 'Región Metropolitana' ? ['Santiago', 'Providencia', 'Maipú'] : form.region === 'Valparaíso' ? ['Valparaíso', 'Viña del Mar'] : ['Concepción', 'Talcahuano']).map((name) => <option key={name}>{name}</option>)}</select></div>
      <div className="col-12"><label className="form-label" htmlFor="delivery">Entrega</label><select className="form-select" id="delivery" name="delivery" value={form.delivery} onChange={update}><option value="estandar">Estándar (3 a 5 días)</option><option value="express">Express (1 a 2 días)</option></select></div>
      <div className="col-12"><label className="form-label" htmlFor="paymentResult">Resultado de pago para demostración</label><select className="form-select" id="paymentResult" name="simulatedResult" value={form.simulatedResult} onChange={update}><option value="aprobado">Simular pago aprobado</option><option value="rechazado">Simular pago rechazado</option></select><div className="form-text">La evaluación usa una pasarela simulada; no se procesan pagos reales.</div></div>
    </div>{error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}<button className="btn btn-primary mt-4" type="submit" disabled={busy}>Confirmar compra</button>
  </form></div><aside className="col-lg-5"><div className="summary-card"><h2 className="h4">Resumen del pedido</h2>{cart.map((item) => <div className="d-flex justify-content-between gap-3 py-2" key={item.id}><span>{item.title} × {item.quantity}</span><span>{formatPrice(effectivePrice(item) * item.quantity)}</span></div>)}<hr /><div className="d-flex justify-content-between"><strong>Total</strong><strong>{formatPrice(cartTotal(cart))}</strong></div></div></aside></div></main>;
}

function OrderResult({ success, go, order }) {
  return <main className="container section-space"><section className={`result-card ${success ? 'result-success' : 'result-failure'}`}><span className="result-mark">{success ? '✓' : '!'}</span><h1>{success ? '¡Compra realizada!' : 'No se pudo completar el pago'}</h1><p>{success ? 'Tu pedido fue registrado. Aquí tienes el resumen.' : 'El pago fue rechazado en esta simulación. Tus libros siguen en el carrito.'}</p>{order && <div className="order-receipt"><strong>Pedido {order.id}</strong><p>{order.name} · {order.email}</p><p>{order.address}, {order.commune}, {order.region}</p><p>Entrega {order.delivery === 'express' ? 'express' : 'estándar'}</p><div className="d-flex justify-content-between"><span>Total</span><strong>{formatPrice(order.total)}</strong></div></div>}<button className="btn btn-primary mt-3" onClick={() => go(success ? '/' : '/carrito')}>{success ? 'Volver a la tienda' : 'Volver al carrito'}</button></section></main>;
}

export function Login({ onLogin, go, registration = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmation: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (registration && form.password !== form.confirmation) {
      setError('Las contraseñas deben coincidir.');
      return;
    }
    setBusy(true);
    try {
      const profile = registration
        ? await auth.register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
        : await auth.login({ email: form.email.trim(), password: form.password });
      onLogin(profile);
      go(profile.role === 'cliente' ? '/' : '/admin');
    } catch (problem) {
      setError(problem.status === 401 ? 'Correo o contraseña incorrectos.' : problem.message);
    } finally { setBusy(false); }
  }

  return <main className="container section-space narrow"><form className="form-panel" onSubmit={submit}>
    <h1>{registration ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
    {registration && <label className="d-block mb-3">Nombre completo<input name="name" className="form-control" required maxLength={120} value={form.name} onChange={update} /></label>}
    <label className="d-block mb-3">Correo electrónico<input id="loginEmail" name="email" type="email" className="form-control" autoComplete="email" required maxLength={254} value={form.email} onChange={update} /></label>
    <label className="d-block mb-3">Contraseña<input id="loginPassword" name="password" type="password" className="form-control" autoComplete={registration ? 'new-password' : 'current-password'} required minLength={registration ? 8 : undefined} maxLength={72} value={form.password} onChange={update} /></label>
    {registration && <label className="d-block mb-3">Confirma la contraseña<input name="confirmation" type="password" className="form-control" autoComplete="new-password" required value={form.confirmation} onChange={update} /></label>}
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    <button disabled={busy} className="btn btn-primary">{registration ? 'Registrarme' : 'Ingresar'}</button>
    <button type="button" className="btn btn-link" onClick={() => go(registration ? '/login' : '/registro')}>{registration ? 'Ya tengo una cuenta' : 'Quiero registrarme'}</button>
  </form></main>;
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/');
  const [books, setBooks] = useState(data.getBooks());
  const [cart, setCart] = useState(data.getCart());
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);
  const [order, setOrder] = useState(null);
  const [videoConfig] = useState(data.getVideo());
  const [apiStatus, setApiStatus] = useState('Conectando API…');
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState('');
  const go = (path) => { window.location.hash = path; setRoute(path); window.scrollTo(0, 0); };
  const refresh = () => { setBooks(data.getBooks()); setCart(data.getCart()); };
  const reloadCatalog = async () => {
    const result = await publicApi('/libros');
    data.saveBooks(result);
    setApiStatus('API conectada');
  };
  useEffect(() => {
    let active = true;
    const expired = () => { setSession(null); setOrder(null); };
    window.addEventListener('zonalibros:logout', expired);
    auth.restore().then(profile => { if (active) setSession(profile); })
      .catch(problem => { if (active && problem.status !== 401) setToast('No se pudo recuperar la sesión.'); })
      .finally(() => { if (active) setRestoring(false); });
    const routeChange = () => setRoute(window.location.hash.slice(1) || '/');
    const dataChange = () => refresh();
    window.addEventListener('hashchange', routeChange); window.addEventListener('zonalibros:data', dataChange);
    reloadCatalog().catch(() => setApiStatus('API desconectada'));
    return () => { active = false; window.removeEventListener('zonalibros:logout', expired); window.removeEventListener('hashchange', routeChange); window.removeEventListener('zonalibros:data', dataChange); };
  }, []);
  const add = (id) => { if (session?.role === 'admin' || session?.role === 'vendedor') { setToast('Esta cuenta no puede comprar.'); } else { addToCart(id); refresh(); setToast('Libro agregado al carrito.'); } };
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(''), 2400); return () => clearTimeout(timer); }, [toast]);
  const staff = session?.role === 'admin' || session?.role === 'vendedor';
  const customer = session?.role === 'cliente';
  const privateRoute = ['/admin', '/checkout', '/mis-compras', '/compra-exitosa', '/compra-fallida'].includes(route);
  const accessMessage = (message) => <main className="container section-space"><p className="alert alert-warning">{message} {!session && <button className="btn btn-link" onClick={() => go('/login')}>Ingresar</button>}</p></main>;
  const page = restoring && privateRoute ? <main className="container section-space" role="status">Comprobando sesión…</main>
    : session?.role === 'vendedor' || (staff && route === '/admin') ? <StaffPanel key={session.id} books={books} role={session.role} onCatalogChange={reloadCatalog} onDetail={setDetail} />
    : route === '/admin' ? accessMessage('Esta pantalla requiere un perfil de administración o ventas.')
    : privateRoute && !customer ? accessMessage('Inicia sesión como cliente para continuar.')
    : staff && route === '/carrito' ? accessMessage('Esta cuenta no tiene acceso a la compra.')
    : route === '/' ? <Home books={books} onAdd={staff ? undefined : add} onDetail={setDetail} go={go} videoConfig={videoConfig} />
    : route === '/categorias' ? <Catalog books={books} onAdd={staff ? undefined : add} onDetail={setDetail} categoryOnly />
    : route === '/ofertas' ? <Catalog books={books} onAdd={staff ? undefined : add} onDetail={setDetail} offersOnly />
    : route === '/carrito' ? <Cart cart={cart} go={go} refresh={refresh} />
    : route === '/checkout' ? <Checkout cart={cart} session={session} go={go} refresh={refresh} onOrder={setOrder} />
    : route === '/mis-compras' ? <main className="container section-space"><OrderHistory key={session.id} customer /></main>
    : route === '/compra-exitosa' && order?.status === 'aprobado' ? <OrderResult success go={go} order={order} />
    : route === '/compra-fallida' && order?.status === 'rechazado' ? <OrderResult success={false} go={go} order={order} />
    : route === '/login' ? <Login key="login" onLogin={setSession} go={go} />
    : route === '/registro' ? <Login key="register" registration onLogin={setSession} go={go} />
    : <main className="container section-space"><div className="alert alert-warning">No encontramos esa página. <button className="btn btn-link" onClick={() => go('/')}>Volver al inicio</button></div></main>;
  return <><Header route={route} session={session} cartCount={cart.reduce((n, item) => n + item.quantity, 0)} go={go} onLogout={async () => { try { await auth.logout(); setSession(null); setOrder(null); setDetail(null); go('/'); } catch { setToast('No se pudo cerrar la sesión. Intenta otra vez.'); } }} />{page}<footer className="site-footer"><div className="container d-flex flex-column flex-md-row justify-content-between gap-2"><span>ZONALIBROS · Mundo antiguo</span><span>Proyecto académico · Compra simulada · {apiStatus}</span></div></footer>{toast && <div className="toast-note" role="status">{toast}</div>}<BookModal book={detail} onClose={() => setDetail(null)} onAdd={staff ? undefined : add} /></>;
}
