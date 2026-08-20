import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeManifest } from './sanitize';

const sampleManifest = {
  type: 'Manifest',
  id: 'http://localhost:3000/manifests/abc',
  label: { '@none': ['Skull [Mesh] [CT]'] },
  metadata: [{ label: { '@none': ['Title'] }, value: { '@none': ['MorphoSource Media 000200207'] } }],
  requiredStatement: { label: { '@none': ['Attribution'] }, value: { '@none': ['Provided courtesy of Example Institution'] } },
  provider: [{ id: 'https://example.org/about', type: 'Agent', label: { en: ['Example Organization'] } }],
  navPlace: { type: 'FeatureCollection', features: [] },
  rendering: [{ id: 'https://example.org/1.pdf', type: 'Text', label: { en: ['PDF'] } }],
  items: [
    {
      type: 'Scene',
      id: 'http://localhost:3000/manifests/abc/scene/1',
      label: { '@none': ['JWB_Work-selected-000658129.zip'] },
      items: [
        {
          type: 'AnnotationPage',
          id: 'http://localhost:3000/manifests/abc/scene/1/annotation_page/1',
          items: [
            {
              type: 'Annotation',
              id: 'http://localhost:3000/manifests/abc/scene/1/annotation_page/1/annotation/0',
              motivation: ['painting'],
              body: { type: 'SpecificResource', source: { id: 'http://localhost:3000/downloads/xyz?file=glb', type: 'Model', format: 'model/gltf+json' } },
              target: { id: 'http://localhost:3000/manifests/abc/scene/1', type: 'Scene' },
            },
            {
              id: 'http://localhost/iiif/annotations/commenting/000200207/0',
              type: 'Annotation',
              summary: { none: ['minimally distorted'] },
              bodyValue: 'skull',
              motivation: ['commenting'],
            },
          ],
        },
      ],
    },
  ],
};

test('removes identifying top-level properties', () => {
  const result = sanitizeManifest(sampleManifest) as any;
  assert.equal(result.metadata, undefined);
  assert.equal(result.requiredStatement, undefined);
  assert.equal(result.provider, undefined);
  assert.equal(result.navPlace, undefined);
  assert.equal(result.rendering, undefined);
});

test('replaces labels with a generic placeholder instead of deleting them', () => {
  const result = sanitizeManifest(sampleManifest) as any;
  assert.deepEqual(result.label, { '@none': ['Mystery Specimen'] });
  assert.deepEqual(result.items[0].label, { '@none': ['Mystery Specimen'] });
});

test('strips bodyValue and summary from nested commenting annotations', () => {
  const result = sanitizeManifest(sampleManifest) as any;
  const commentAnnotation = result.items[0].items[0].items[1];
  assert.equal(commentAnnotation.bodyValue, undefined);
  assert.equal(commentAnnotation.summary, undefined);
  assert.equal(commentAnnotation.motivation[0], 'commenting');
});

test('preserves structural properties needed to render the 3D content', () => {
  const result = sanitizeManifest(sampleManifest) as any;
  const paintingAnnotation = result.items[0].items[0].items[0];
  assert.equal(paintingAnnotation.body.source.id, 'http://localhost:3000/downloads/xyz?file=glb');
  assert.equal(paintingAnnotation.body.source.format, 'model/gltf+json');
  assert.equal(result.id, 'http://localhost:3000/manifests/abc');
  assert.equal(result.type, 'Manifest');
});

test('does not mutate the original manifest', () => {
  sanitizeManifest(sampleManifest);
  assert.deepEqual(sampleManifest.label, { '@none': ['Skull [Mesh] [CT]'] });
  assert.equal(sampleManifest.metadata.length, 1);
});
