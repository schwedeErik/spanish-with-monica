import { CONTACT } from "../content";
import { Go } from "./Go";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <div className="foot">
          <Go to="oaxaca">Oaxaca guide</Go>
          <a href={`mailto:${CONTACT.email}`}>Email</a>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
        </div>
      </div>
    </footer>
  );
}
