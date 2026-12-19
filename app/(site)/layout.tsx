import { AuthProvider } from "@/context/AuthContext";
// import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

async function getCategories() {
  try {
    const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_API_URL || "https://api.faanks.com";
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
        {/* <Header /> */}
        <Navbar initialCategories={categories} />
        {children}
        <Footer />
      </div>
    </AuthProvider>
  );
}

