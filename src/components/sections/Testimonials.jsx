import { useEffect, useRef } from 'react'
import { testimonials } from '../../data/content.js'
import ScrollAnim from '../ScrollAnim.jsx'
import SplitTitle from '../SplitTitle.jsx'

const BPTL_WIDGET_SRC = 'https://widget.bestplacetolive.com/bptl/78cd295735a8'

export default function Testimonials() {
  const widgetRef = useRef(null)

  useEffect(() => {
    const container = widgetRef.current
    if (!container) return

    container.innerHTML = ''
    document.querySelectorAll(`script[src="${BPTL_WIDGET_SRC}"]`).forEach((el) => el.remove())

    const script = document.createElement('script')
    script.src = BPTL_WIDGET_SRC
    script.async = true
    document.body.appendChild(script)

    return () => {
      script.remove()
      container.innerHTML = ''
    }
  }, [])

  return (
    <ScrollAnim as="section" id="testimonials" className="lb-testimonials container lb-shadow lb-radius-tr" animation="fade-up" duration={1}>
      <div className="d-flex flex-column gap-4">
        <SplitTitle as="h2" className="text-center mb-0 lb-testimonials-title d-none" text={testimonials.title} />
        <article className="widgetBPTL" ref={widgetRef} />
      </div>
    </ScrollAnim>
  )
}
