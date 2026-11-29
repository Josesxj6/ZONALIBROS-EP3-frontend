import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { BookCard, BookGrid, Catalog, Checkout, Login } from '../src/App.jsx';
import { StaffPanel } from '../src/StaffPanel.jsx';
import { addToCart, cartTotal, data, effectivePrice, initialBooks, updateCartQuantity } from '../src/data.js';

describe('Componentes del catálogo y operaciones de datos', () => {
  let host;
  let root;
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    data.saveBooks(initialBooks);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    localStorage.clear();
  });

  it('1. muestra título y autor recibidos por props', () => {
    act(() => root.render(<BookCard book={initialBooks[0]} onDetail={() => {}} />));
    expect(host.textContent).toContain('La Odisea');
    expect(host.textContent).toContain('Homero');
  });
  it('2. muestra el precio con formato chileno', () => {
    act(() => root.render(<BookCard book={initialBooks[0]} onDetail={() => {}} />));
    expect(host.textContent).toContain('$12.990');
  });
  it('3. marca un libro que tiene precio de oferta', () => {
    act(() => root.render(<BookCard book={initialBooks[1]} onDetail={() => {}} />));
    expect(host.textContent).toContain('Oferta');
    expect(host.textContent).toContain('$11.990');
  });
  it('4. ejecuta la función recibida al agregar un libro', () => {
    const onAdd = jasmine.createSpy('onAdd');
    act(() => root.render(<BookCard book={initialBooks[0]} onAdd={onAdd} onDetail={() => {}} />));
    act(() => host.querySelector('button.btn-primary').click());
    expect(onAdd).toHaveBeenCalledOnceWith(1);
  });
  it('5. muestra cada libro de la lista recibida', () => {
    act(() => root.render(<BookGrid books={initialBooks.slice(0, 3)} onDetail={() => {}} />));
    expect(host.querySelectorAll('.book-card').length).toBe(3);
  });
  it('6. muestra un mensaje cuando la búsqueda no tiene coincidencias', () => {
    act(() => root.render(<BookGrid books={[]} onDetail={() => {}} />));
    expect(host.textContent).toContain('No encontramos libros');
  });
  it('7. actualiza los resultados al escribir en el filtro de búsqueda', () => {
    act(() => root.render(<Catalog books={initialBooks} onDetail={() => {}} categoryOnly />));
    const input = host.querySelector('#searchBooks');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'odisea');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('.book-card').length).toBe(1);
    expect(host.textContent).toContain('La Odisea');
  });
  it('8. calcula el precio final con descuento', () => {
    expect(effectivePrice(initialBooks[1])).toBe(11990);
    expect(effectivePrice(initialBooks[0])).toBe(12990);
  });
  it('9. suma los subtotales del carrito', () => {
    expect(cartTotal([{ ...initialBooks[1], quantity: 2 }, { ...initialBooks[0], quantity: 1 }])).toBe(36970);
  });
  it('10. agrega un libro al almacenamiento y aumenta su cantidad al repetir la acción', () => {
    addToCart(1);
    addToCart(1);
    expect(data.getCart().length).toBe(1);
    expect(data.getCart()[0].quantity).toBe(2);
  });
  it('11. actualiza y elimina una línea del carrito al bajar su cantidad a cero', () => {
    addToCart(1);
    updateCartQuantity(1, 2);
    expect(data.getCart()[0].quantity).toBe(2);
    updateCartQuantity(1, 0);
    expect(data.getCart().length).toBe(0);
  });
  it('12. informa que el carrito debe tener libros antes de continuar al pago', () => {
    act(() => root.render(<Checkout cart={[]} session={null} go={() => {}} refresh={() => {}} />));
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(host.textContent).toContain('Agrega al menos un libro');
  });
  it('13. muestra un error si la API rechaza el inicio de sesión', async () => {
    spyOn(globalThis, 'fetch').and.resolveTo(new Response('{}', { status: 401 }));
    act(() => root.render(<Login onLogin={() => {}} go={() => {}} />));
    const setValue = (selector, value) => {
      const input = host.querySelector(selector);
      act(() => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };
    setValue('#loginEmail', 'invalido@example.test');
    setValue('#loginPassword', 'invalida');
    await act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(host.textContent).toContain('Correo o contraseña incorrectos.');
  });
  it('14. oculta las acciones administrativas en el perfil vendedor', async () => {
    spyOn(globalThis, 'fetch').and.resolveTo(new Response('[]'));
    await act(async () => root.render(<StaffPanel books={initialBooks} role='vendedor' />));
    expect(host.textContent).toContain('Catálogo');
    expect(host.textContent).not.toContain('Agregar libro');
    expect(host.querySelector('#adminForm')).toBeNull();
  });
  it('15. habilita la selección de comuna después de elegir región', () => {
    act(() => root.render(<Checkout cart={[]} session={null} go={() => {}} refresh={() => {}} />));
    const region = host.querySelector('#region');
    act(() => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(region), 'value').set.call(region, 'Región Metropolitana');
      region.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('#commune').disabled).toBe(false);
  });
  it('16. usa los libros recibidos desde el catálogo', () => {
    data.saveBooks([initialBooks[0]]);
    expect(data.getBooks()).toEqual([initialBooks[0]]);
    expect(addToCart(999)).toEqual([]);
  });
  it('17. elimina del carrito las cantidades agotadas', () => {
    addToCart(2);
    updateCartQuantity(2, 0);
    expect(data.getCart()).toEqual([]);
  });
});
