import { CONTACT, DOMAIN } from "../content";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <p className="sign" role="img" aria-label={DOMAIN}>
          <span aria-hidden="true">
            spanishteacher
            <i />
            mx
          </span>
        </p>
        <div className="foot">
          <p>Mónica Ramírez, psychologist and Spanish teacher</p>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
        </div>
      </div>
    </footer>
  );
}
