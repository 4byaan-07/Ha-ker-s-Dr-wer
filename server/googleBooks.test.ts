import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleBooksSearchQuery,
  redactSecrets,
  sanitizeVolumeItem,
} from './googleBooks';

test('redactSecrets strips query keys and raw API secrets', () => {
  const fakeSecret = 'AIzaSyFakeSecretValue12345';
  const raw = `Fetch failed for https://www.googleapis.com/books/v1/volumes?q=test&key=${fakeSecret} with token ${fakeSecret}`;
  const clean = redactSecrets(raw, fakeSecret);
  assert.equal(clean.includes(fakeSecret), false);
  assert.ok(clean.includes('key=[REDACTED]'));
});

test('sanitizeVolumeItem strips api keys from links and upgrades http to https', () => {
  const sanitized = sanitizeVolumeItem({
    id: 'vol12345',
    volumeInfo: {
      title: 'Hacking APIs',
      authors: ['Corey J. Ball'],
      publisher: 'No Starch Press',
      publishedDate: '2022',
      pageCount: 368,
      industryIdentifiers: [
        { type: 'ISBN_13', identifier: '9781718502444' },
        { type: 'ISBN_10', identifier: '1718502443' },
      ],
      previewLink: 'http://books.google.com/books?id=vol12345&key=SECRET_KEY_HERE',
      infoLink: 'https://books.google.com/books?id=vol12345&key=SECRET_KEY_HERE',
      imageLinks: {
        thumbnail: 'http://books.google.com/books/content?id=vol12345&img=1',
      },
    },
    accessInfo: {
      embeddable: true,
      viewability: 'PARTIAL',
      publicDomain: false,
    },
  });

  assert.ok(sanitized);
  assert.equal(sanitized.volumeId, 'vol12345');
  assert.equal(sanitized.isbn13, '9781718502444');
  assert.equal(sanitized.embeddable, true);
  assert.equal(sanitized.previewLink?.includes('SECRET_KEY_HERE'), false);
  assert.equal(sanitized.infoLink?.includes('SECRET_KEY_HERE'), false);
  assert.ok(sanitized.previewLink?.startsWith('https://'));
  assert.ok(sanitized.thumbnail?.startsWith('https://'));
});

test('buildGoogleBooksSearchQuery prioritizes ISBN and clean title/author filters', () => {
  assert.equal(
    buildGoogleBooksSearchQuery({ isbn: '978-1-7185-0244-4', title: 'Ignored' }),
    'isbn:9781718502444'
  );
  assert.equal(
    buildGoogleBooksSearchQuery({ title: 'Web Hacking 101', author: 'Peter Yaworski' }),
    'intitle:"Web Hacking 101" inauthor:"Peter Yaworski"'
  );
  assert.equal(
    buildGoogleBooksSearchQuery({ title: 'Network Security', author: 'HackFlix Guides' }),
    'intitle:"Network Security"'
  );
});
