import { recipient } from '../data/content'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <span className="site-footer__line" aria-hidden="true" />
      <p>
        Made with love, for {recipient.name}
        <span className="site-footer__heart" aria-hidden="true">
          ♥
        </span>
      </p>
      <p className="site-footer__date">{recipient.birthday}</p>
    </footer>
  )
}

export default SiteFooter
