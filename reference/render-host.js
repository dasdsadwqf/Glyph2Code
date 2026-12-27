const host = document.querySelector('#render')
let app

window.scheduleRender = (data, reference) => {
  host.dataset.state = 'running'
  setTimeout(async () => {
    try {
      app?.unmount()
      const { component, props } = reference
        ? window.GlyphReference.resolve(data)
        : { component: window.GlyphSubmission, props: { record: data.record, options: data.options } }
      if (!component) throw Error('Missing compiled Vue component')
      app = Vue.createApp({ render: () => Vue.h(component, props) })
      let runtimeError
      app.config.errorHandler = error => { runtimeError = error }
      app.mount(host)
      await Vue.nextTick()
      await document.fonts.ready
      if (runtimeError) throw runtimeError
      const inputError = reference && host.querySelector('[data-reference-error]')?.getAttribute('data-reference-error')
      if (inputError) throw Error(inputError)
      if (reference && data.auditEmbeddedImages) {
        await Promise.all(Array.from(host.querySelectorAll('svg image'), async element => {
          const href = element.getAttribute('href')
          if (!href?.startsWith('data:image/')) throw Error('Expected an embedded reference image')
          const image = new Image()
          image.src = href
          await image.decode()
        }))
      }
      const svg = host.querySelector(':scope > svg')
      const canvasReference = reference && data.auditSurface === 'canvas'
      const canvas = canvasReference ? host.querySelector(':scope > canvas') : null
      const status = host.querySelector(':scope > [role="status"]')
      const surface = canvasReference ? canvas : svg
      const auditedStatus = reference && data.auditStatus?.[surface?.getAttribute(data.auditStatus.attribute)]
      const hasAuditedStatus = host.children.length === 2 && auditedStatus === status?.textContent
        && typeof auditedStatus === 'string'
      const message = reference && !surface
        ? host.querySelector(':scope > [role="status"], :scope > [role="alert"]')?.textContent?.trim()
        : ''
      const detail = message ? `: ${message}` : ''
      if (canvasReference) {
        if ((!hasAuditedStatus && host.children.length !== 1) || !canvas?.width || !canvas?.height) {
          throw Error('Expected one non-empty-size Canvas root' + detail)
        }
        Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', objectFit: 'contain' })
      } else if ((!hasAuditedStatus && host.children.length !== 1) || !svg || !svg.getAttribute('viewBox')) {
        throw Error('Expected one root SVG with a viewBox' + detail)
      }
      host.dataset.state = 'ok'
    } catch (error) {
      host.dataset.error = String(error).slice(0, 500)
      host.dataset.state = 'error'
    }
  }, 0)
}
