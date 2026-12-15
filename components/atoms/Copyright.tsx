import { cacheLife } from "next/cache";

async function currentYear() {
  "use cache";
  cacheLife("days"); // tahun diperbarui otomatis, tanpa membuat halaman jadi dinamis
  return new Date().getFullYear();
}

export default async function Copyright() {
  return <>© {await currentYear()} Mitrexia. Seluruh hak cipta dilindungi.</>;
}
