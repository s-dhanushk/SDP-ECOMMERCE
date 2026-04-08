import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="shell pt-8">
      <div className="panel p-10 text-center">
        <p className="eyebrow">404</p>
        <h1 className="section-title">This path does not exist in TribalCrafts.</h1>
        <Link to="/" className="btn-primary mt-6">
          Return home
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
