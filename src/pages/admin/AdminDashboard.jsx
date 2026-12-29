import { useState } from "react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import ProductForm from "../../components/admin/ProductForm";
import ProductTable from "../../components/admin/ProductTable";

export default function AdminDashboard() {
  const [refresh, setRefresh] = useState(false);

  const refreshProducts = () => {
    setRefresh(!refresh);
  };

  return (
    <div className="bg-[#faf8f5] min-h-screen">
      
      {/* Admin Navbar */}
      <AdminNavbar />

      <div className="p-10">

        <h1 className="text-5xl font-serif mb-10">
          Dashboard
        </h1>

        <ProductForm
          refreshProducts={refreshProducts}
        />

        <ProductTable
          refresh={refresh}
        />

      </div>
    </div>
  );
}