export const initialBooks = [
  { id: 1, title: 'La Odisea', author: 'Homero', publisher: 'Cátedra', price: 12990, image: '/img/odisea.svg', category: 'Grecia', offer: 0, description: 'La gran epopeya del regreso de Odiseo a Ítaca después de la guerra de Troya.' },
  { id: 2, title: 'La Ilíada', author: 'Homero', publisher: 'Gredos', price: 13990, image: '/img/iliada.svg', category: 'Grecia', offer: 11990, description: 'Poema épico situado durante la guerra de Troya, en torno a la ira de Aquiles.' },
  { id: 3, title: 'La República', author: 'Platón', publisher: 'Gredos', price: 14990, image: '/img/republica.svg', category: 'Filosofía', offer: 0, description: 'Diálogo filosófico sobre la justicia, la educación, el gobierno y la sociedad ideal.' },
  { id: 4, title: 'Meditaciones', author: 'Marco Aurelio', publisher: 'Alianza Editorial', price: 11990, image: '/img/meditaciones.svg', category: 'Filosofía', offer: 9990, description: 'Reflexiones del emperador romano sobre la disciplina, el deber y la virtud.' },
  { id: 5, title: 'Vidas Paralelas', author: 'Plutarco', publisher: 'Gredos', price: 16990, image: '/img/vidas-paralelas.svg', category: 'Roma', offer: 0, description: 'Vidas de figuras griegas y romanas, sus virtudes, errores y decisiones.' },
  { id: 6, title: 'La Eneida', author: 'Virgilio', publisher: 'Cátedra', price: 13990, image: '/img/eneida.svg', category: 'Roma', offer: 11990, description: 'Epopeya romana del viaje de Eneas desde Troya hasta Italia y los orígenes de Roma.' }
];

let books = [];
const cartKey = 'zonaLibrosCarritoEP3';

export const data = {
  getBooks: () => books,
  saveBooks(value) {
    books = value;
    window.dispatchEvent(new Event('zonalibros:data'));
  },
  getCart() {
    try { return JSON.parse(localStorage.getItem(cartKey) || '[]'); }
    catch { return []; }
  },
  saveCart(cart) {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event('zonalibros:data'));
    return cart;
  },
  getVideo: () => ({ ruta: '/videos/289640.mp4', visible: true })
};

export function effectivePrice(book) { return book.offer > 0 ? book.offer : book.price; }
export function cartTotal(cart) { return cart.reduce((sum, item) => sum + effectivePrice(item) * item.quantity, 0); }
export function formatPrice(value) { return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value); }

export function addToCart(id) {
  const book = data.getBooks().find((item) => item.id === Number(id));
  if (!book) return data.getCart();
  const cart = data.getCart();
  const item = cart.find((entry) => entry.id === book.id);
  if (item) item.quantity += 1;
  else cart.push({ ...book, quantity: 1 });
  return data.saveCart(cart);
}

export function updateCartQuantity(id, quantity) {
  return data.saveCart(data.getCart().map((item) => item.id === Number(id) ? { ...item, quantity: Number(quantity) } : item).filter((item) => item.quantity > 0));
}
