import Footer from "./Footer";
import Navbar from "./Navbar";

function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-16">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
