import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCoverCandidateUrls,
  EMPTY_COVER_PNG,
  inferSecurityTopic,
  isUsableCoverBuffer,
  parseImageDimensions,
} from './openDiscovery';

test('buildCoverCandidateUrls prioritizes Open Library, Google Cover, Internet Archive, then ISBN', () => {
  const urls = buildCoverCandidateUrls({
    ol: '8513526',
    gc: 'gHpPEAAAQBAJ',
    ia: 'blackhatpythonje0000seit',
    isbn: '978-1-71850-244-4',
  });
  assert.equal(urls.length, 4);
  assert.ok(urls[0].includes('covers.openlibrary.org/b/id/8513526-M.jpg'));
  assert.ok(urls[1].includes('books.google.com/books/content?id=gHpPEAAAQBAJ'));
  assert.ok(urls[2].includes('archive.org/services/img/blackhatpythonje0000seit'));
  assert.ok(urls[3].includes('covers.openlibrary.org/b/isbn/9781718502444-M.jpg'));
});

test('buildCoverCandidateUrls rejects unsafe SSRF strings', () => {
  const urls = buildCoverCandidateUrls({
    ol: '../etc/passwd',
    gc: 'http://127.0.0.1:8080',
    ia: '../../secret',
    isbn: 'not-an-isbn',
  });
  assert.equal(urls.length, 0);
});

test('isUsableCoverBuffer rejects 1x1 empty PNG and non-image bytes', () => {
  assert.equal(isUsableCoverBuffer(EMPTY_COVER_PNG, 'image/png'), false);
  assert.equal(isUsableCoverBuffer(Buffer.from('hello world'), 'text/plain'), false);

  const dims = parseImageDimensions(EMPTY_COVER_PNG);
  assert.deepEqual(dims, { width: 1, height: 1 });
});

test('inferSecurityTopic routes cybersecurity subfields accurately', () => {
  assert.equal(inferSecurityTopic('Practical GraphQL API Security & Bug Bounty'), 'Web security');
  assert.equal(inferSecurityTopic('Kubernetes Container Hardening'), 'Cloud security');
  assert.equal(inferSecurityTopic('Post-Quantum TLS Cryptography'), 'Cryptography');
  assert.equal(inferSecurityTopic('Memory Forensics & Ransomware DFIR'), 'Forensics');
});
