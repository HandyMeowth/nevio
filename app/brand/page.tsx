import type { Metadata } from "next";
import { BrandGallery } from "@/components/brand/BrandGallery";

export const metadata: Metadata = {
  title: "Brand foundation",
};

export default function BrandPage() {
  return <BrandGallery />;
}
