/** Renvoie l'URL si elle est en http(s), sinon undefined : écarte les liens « javascript: » fournis par l'agent. */
export function safeUrl(url) {
  return /^https?:\/\//i.test(url ?? "") ? url : undefined
}
