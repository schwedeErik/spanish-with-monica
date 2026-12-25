import { Footer } from "./components/Footer";
import { Go } from "./components/Go";
import { Header } from "./components/Header";
import { WetDoor } from "./components/House";

export default function NotFound() {
  return (
    <>
      <Header at="?" />
      <main className="wrap lost">
        <div>
          <h1>Nobody’s home</h1>
          <p className="lead">There’s nothing at this address. If a story was only just published, try again in a few minutes.</p>
          <div className="acts">
            <Go to="oaxaca" className="btn">
              Read about Oaxaca
            </Go>
            <Go to="" className="link">
              Back to the street
            </Go>
          </div>
        </div>
        <WetDoor index={1} />
      </main>
      <Footer />
    </>
  );
}
