import { SETTINGS } from '@/config/settings.js';

export const Provenance = SETTINGS.data.provenance;

export function tag(entity, provenance, source = null) {
  entity.userData = entity.userData || {};
  entity.userData.provenance = provenance;
  entity.userData.source = source;
  return entity;
}