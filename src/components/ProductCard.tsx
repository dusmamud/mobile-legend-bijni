import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/format";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/catalog/${product.slug}`} className="product-card">
      <div className="product-card-img-box">
        <img
          src={product.image}
          alt={product.name}
          width={320}
          height={240}
          loading="lazy"
        />
      </div>
      <div className="product-card-body">
        <p className="product-card-brand">{product.brand}</p>
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-price">{formatINR(product.price)}</p>
      </div>
    </Link>
  );
}
