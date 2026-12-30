import { Link as RouterLink, type LinkProps } from 'react-router'

// Match Pages directory URLs on initial loads, client navigations and refreshes.
export function routePath(to: string) {
  if (!to.startsWith('/')) return to
  return to.replace(/^([^?#]*[^/?#])(?=[?#]|$)/, '$1/')
}

export function Link({ to, ...props }: LinkProps) {
  return <RouterLink {...props} to={typeof to === 'string' ? routePath(to) : to} />
}
