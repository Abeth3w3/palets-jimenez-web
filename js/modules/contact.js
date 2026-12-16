/**
 * Página de contacto (solo contacto directo: WhatsApp, teléfono y correo).
 * El enlace de WhatsApp lleva un mensaje inicial según desde dónde se llega:
 *   contacto.html?pedido=1                 → la lista de «Mi pedido»
 *   contacto.html?producto=013             → ese producto del catálogo
 *   contacto.html?tipo=Transporte y entregas → ese tipo de consulta
 */
import { company, contactConfig } from '../data/company.js';
import { products } from '../data/products.js';
import { cart, orderText } from './cart.js';

export function initContact() {
  const params = new URLSearchParams(location.search);
  const product = products.find((p) => p.id === params.get('producto'));
  const type = params.get('tipo');
  const text = params.has('pedido') && !cart.isEmpty() ? orderText()
    : product ? `Hola, me interesa el producto «${product.name}» (Ref. ${product.id}). ¿Podrían indicarme precio y disponibilidad?`
      : type && contactConfig.queryTypes.includes(type) ? `Hola, quería información sobre: ${type}.`
        : company.whatsapp.message;
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    a.href = `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(text)}`;
  });
}
