// app.js runs page code when it loads, so tests import these helpers from here, without a browser.

/** Builds an element. Strings become text nodes; attributes starting with `on` become listeners. */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else if (k === 'value') node.value = v
    else if (k === 'checked') node.checked = Boolean(v)
    else node.setAttribute(k, v === true ? '' : String(v))
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue
    node.append(child instanceof Node ? child : document.createTextNode(String(child)))
  }
  return node
}

/**
 * The DOM's replaceChildren turns an array into one text node ("[object HTMLDivElement],…"), so fill
 * flattens arrays at every depth. It adds children to a fragment one at a time, because a spread of a
 * long transcript can pass the engine's limit on arguments.
 */
export function fill(node, ...children) {
  const fragment = document.createDocumentFragment()
  for (const child of children.flat(Infinity)) fragment.append(child)
  node.replaceChildren(fragment)
}

/**
 * If the user picks another backup while one loads, the earlier load's result must not reach the
 * page. If another run starts, or the picker calls invalidate(), before work finishes, run skips apply.
 */
export function newestOnly() {
  let last = 0
  const run = async (work, apply) => {
    const id = ++last
    const result = await work()
    if (id === last) apply(result)
  }
  run.invalidate = () => {
    last++
  }
  return run
}
