/**
 * Strips IIIF Presentation API properties that identify or describe a
 * specimen, so a manifest can be shown without revealing what it is.
 */

const GENERIC_LABEL = 'Mystery Specimen';

/**
 * Properties whose entire value is identifying or descriptive text/links,
 * removed wherever they occur in the manifest tree (per the IIIF
 * Presentation 4.0 model: metadata, summary, requiredStatement, provider,
 * homepage, logo, seeAlso, rendering, thumbnail, navDate, navPlace,
 * partOf, bodyValue).
 */
const STRIPPED_PROPERTIES = new Set([
  'metadata',
  'summary',
  'requiredStatement',
  'provider',
  'homepage',
  'logo',
  'seeAlso',
  'rendering',
  'thumbnail',
  'navDate',
  'navPlace',
  'partOf',
  'bodyValue',
]);

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/**
 * Returns a deep copy of `manifest` with identifying metadata removed.
 * `label` properties are replaced with a generic placeholder (rather than
 * deleted) since the IIIF model requires Manifests to carry a label and
 * many viewers expect one on other container types too.
 */
export function sanitizeManifest(manifest: unknown): unknown {
  return stripNode(manifest as JsonValue);
}

function stripNode(node: JsonValue): JsonValue {
  if (Array.isArray(node)) {
    return node.map(stripNode);
  }

  if (node !== null && typeof node === 'object') {
    const result: { [key: string]: JsonValue } = {};
    for (const [key, value] of Object.entries(node)) {
      if (STRIPPED_PROPERTIES.has(key)) continue;
      result[key] = key === 'label' ? genericLabel(value) : stripNode(value);
    }
    return result;
  }

  return node;
}

/**
 * Builds a replacement label using the same language key as the original
 * (falling back to "none") so downstream viewers that key off a specific
 * language still find a value.
 */
function genericLabel(originalLabel: JsonValue): JsonValue {
  const langKey =
    originalLabel !== null && typeof originalLabel === 'object' && !Array.isArray(originalLabel)
      ? Object.keys(originalLabel)[0]
      : undefined;
  return { [langKey ?? 'none']: [GENERIC_LABEL] };
}
