'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Box, Sparkles } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Product } from '@/data/products';

const CardModelViewer = dynamic(() => import('@/3d/CardModelViewer'), {
  ssr: false,
  loading: () => null,
});

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const posterImage = product.images?.[0] || '';
  const modelUrl = product.modelUrl || product.model;

  const effectiveBadge = product.badge || (product.isCustomizable ? 'CUSTOMIZABLE' : undefined);

  const getBadgeStyle = (badge?: string) => {
    switch (badge?.toUpperCase()) {
      case 'CUSTOM':
      case 'CUSTOMIZABLE':
        return 'bg-[#FAF7F2]/95 text-[#242321] border-[#D4C5B0] shadow-xs';
      case 'NEW':
        return 'bg-[#E8DCCB] text-[#49392E] border-[#D4C5B0]';
      case 'LIMITED':
        return 'bg-[#242321] text-[#E8DCCB] border-[#38332A]';
      default:
        return 'bg-white/90 text-[#242321] border-[#E8DCCB]';
    }
  };

  const hasPrice = product.price > 0;
  const formattedPrice = hasPrice
    ? `${product.pricePrefix || ''}${formatPrice(product.price)}`
    : 'Quote on Request';
  const viewActionLabel = modelUrl ? 'VIEW IN 3D' : hasPrice ? 'VIEW PRODUCT' : 'ENQUIRE';

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col h-full"
    >
      <Link
        href={`/product/${product.slug || product.id}`}
        className="flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#242321] rounded-2xl"
      >
        {/* Visual Showcase Container */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#FAF7F2] border border-[#E8DCCB] transition-all duration-500 ease-out group-hover:border-[#A58B70] group-hover:shadow-[0_12px_32px_rgba(36,35,33,0.06)]">
          {effectiveBadge &&
            ['NEW', 'CUSTOM', 'CUSTOMIZABLE', 'LIMITED'].includes(effectiveBadge.toUpperCase()) && (
              <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase border font-medium ${getBadgeStyle(
                    effectiveBadge
                  )}`}
                >
                  {effectiveBadge}
                </span>
              </div>
            )}

          {modelUrl && (
            <div className="absolute top-3.5 right-3.5 z-20 pointer-events-none flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 backdrop-blur-xs border border-[#E8DCCB] text-[#6F6B63] group-hover:text-[#242321] transition-colors">
              <Box className="w-3 h-3" />
              <span className="text-[10px] font-mono font-medium tracking-tight">3D</span>
            </div>
          )}

          {/* 3D Model / Studio Image (only mount WebGL preview on hover so initial shop photos always show crisply) */}
          <div className="w-full h-full">
            {modelUrl && isHovered ? (
              <CardModelViewer
                modelUrl={modelUrl}
                posterImage={posterImage}
                isHovered={isHovered}
                productName={product.name}
              />
            ) : posterImage && !imgError ? (
              <img
                src={posterImage}
                alt={product.name}
                onError={() => setImgError(true)}
                className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EFE8DC]/60">
                <Sparkles className="w-6 h-6 text-[#A58B70] mb-2" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#6F6B63]">
                  LAYER XYZ EDITION
                </span>
                <span className="text-xs font-medium text-[#242321] mt-1 line-clamp-2 max-w-[180px]">
                  {product.name}
                </span>
              </div>
            )}
          </div>

          {/* Hover Floating Action */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out">
            <span className="inline-flex items-center gap-1.5 bg-[#242321] text-[#F5F0E8] px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider shadow-md whitespace-nowrap">
              {viewActionLabel}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>

        {/* Product Information */}
        <div className="pt-4 flex flex-col flex-1 justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="text-base md:text-lg font-medium text-[#242321] tracking-tight group-hover:text-[#49392E] transition-colors">
                {product.name}
              </h3>
            </div>
            <p className="text-sm text-[#6F6B63] line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mt-3 pt-2.5 flex items-center justify-between border-t border-[#E8DCCB]/70">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-sm font-semibold text-[#242321]">
                {formattedPrice}
              </span>
              {product.unitLabel && (
                <span className="text-[11px] font-mono text-[#6F6B63]">
                  {product.unitLabel}
                </span>
              )}
              {product.minOrderQty && product.minOrderQty > 1 && (
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#49392E] bg-[#E8DCCB]/60 px-1.5 py-0.5 rounded-full">
                  MOQ {product.minOrderQty}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#6F6B63] group-hover:text-[#242321] transition-colors">
              {product.isCustomizable ? 'Enquire / Order' : 'View'}
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default ProductCard;
