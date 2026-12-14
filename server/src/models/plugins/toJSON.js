// Shared JSON shape for every model: expose `id`, hide `_id`, `__v` and any listed private fields.
export function toJSONPlugin(schema, { hide = [] } = {}) {
  schema.set('toJSON', {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      for (const field of hide) delete ret[field];
      return ret;
    },
  });
}
