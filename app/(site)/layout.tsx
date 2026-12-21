import { AuthProvider } from "@/context/AuthContext";
// import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_URL } from "@/lib/env";

async function getCategories() {
  try {
    const baseUrl = API_URL;
    const res = await fetch(`${baseUrl}/categories`, {
      next: { revalidate: 300, tags: ['categories'] },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const raw = Array.isArray(json) ? json : json?.data || [];
    return raw.filter(
      (c: any) => c.slug !== 'uncategorized' && c.name?.toLowerCase() !== 'uncategorized'
    );
  } catch (err) {
    console.error("Failed to fetch layout categories on server:", err);
    return [];
  }
}

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategories();

  return (
    <AuthProvider>
      <div className="w-full mx-auto">
        {/* Client Color Comparison: Navbar A (Top of K: #044AD6) vs Navbar B (Lower K: #042972) */}
        <Navbar
          initialCategories={categories}
          themeVariant="A"
          disableSticky
          previewLabel="Option A · Top of K (#044AD6)"
        />
        <Navbar
          initialCategories={categories}
          themeVariant="B"
          previewLabel="Option B · Lower K (#042972)"
        />
        {children}
        <Footer />
      </div>
    </AuthProvider>
  );
}

