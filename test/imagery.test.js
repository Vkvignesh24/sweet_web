import test from 'node:test';
import assert from 'node:assert/strict';
import {
  categoryImage,
  productImage,
  realImage,
  editorial,
  localSet,
} from '../src/imagery.js';
test('legacy category artwork is replaced by matching editorial photography', () =>
  assert.equal(
    categoryImage({ slug: 'ready-mix-podi', image: '/images/homemade.webp' }),
    editorial.podi
  ));
test('missing product photo uses category illustration', () =>
  assert.deepEqual(productImage({ categoryName: 'Laddus Types' }), {
    src: editorial.laddu,
    illustrative: true,
  }));
test('combo uses collection illustration', () =>
  assert.equal(productImage({ type: 'combo' }).src, editorial.collection));
test('uploaded Cloudinary photograph takes priority', () =>
  assert.equal(
    productImage({
      images: [
        '/images/sweets.webp',
        'https://res.cloudinary.com/demo/image/upload/v123/product.webp',
      ],
    }).illustrative,
    false
  ));
test('old cartoon artwork is not a real product image', () =>
  assert.equal(realImage('/images/instant-flour-mix.svg'), false));
test('responsive local photo has smaller image candidate', () =>
  assert.match(localSet(editorial.flour), /384w/));
test('flour category always displays the corrected food photograph',()=>assert.equal(categoryImage({slug:'instant-flour-mix',image:'https://example.com/laptop.jpg'}),editorial.flour));
