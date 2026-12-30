// The CLI accepts the lowercase release name without its publisher.
export const alias = (id) => id.split('/').at(-1).toLowerCase()
