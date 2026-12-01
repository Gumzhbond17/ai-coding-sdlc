import Footer from "@/app/ui/footer";
import Header from "@/app/ui/header";
import StoreProvider from "@/app/ui/store-provider";

// Storefront chrome (header, footer, cart state) — not applied to /design.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <StoreProvider>
      <Header />
      {children}
      <Footer />
    </StoreProvider>
  );
}
