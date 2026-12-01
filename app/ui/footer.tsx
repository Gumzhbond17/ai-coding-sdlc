// Cached so the year is captured into the static shell (required with Cache Components).
async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h4>Greenly Grocery</h4>
            <p>Fresh produce, pantry staples and everyday essentials delivered to your door.</p>
          </div>
          <div><h4>Shop</h4><ul><li><a href="#">Fresh</a></li><li><a href="#">Frozen</a></li><li><a href="#">Deals Today</a></li></ul></div>
          <div><h4>Help</h4><ul><li><a href="#">Shipping</a></li><li><a href="#">Returns</a></li><li><a href="#">Contact</a></li></ul></div>
          <div><h4>Company</h4><ul><li><a href="#">About</a></li><li><a href="#">Blog</a></li><li><a href="#">Careers</a></li></ul></div>
        </div>
        <p className="copy">© <CurrentYear /> Greenly Grocery. All rights reserved.</p>
      </div>
    </footer>
  );
}
