import React from 'react';
import { MapPin, Phone, Clock, Download } from 'lucide-react';
import { DEPARTMENTS, STORE_INFO } from '../data/storeConfig';

export default function Footer({
  lang,
  navigate,
  onOpenTrack,
  onOpenShowroom,
  onOpenSizeGuide,
  onInstallApp,
  isInstalled = false,
}) {
  const isBn = lang === 'bn';

  return (
    <footer className="bg-[#16110F] text-[#D8CEC2] border-t border-[#2E2622] pb-20 lg:pb-0">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-3 bg-white/95 px-3.5 py-2 rounded-xl keep-light-frame">
              <img src="/m/logo-dressup.png" alt="Dress Up" className="h-7 w-auto" />
            </div>
            <p className="text-xs sm:text-sm text-[#BEB3A7] leading-relaxed max-w-sm">
              {isBn
                ? 'ঢাকার নিজস্ব হাতের কাজের পোশাকের পাশাপাশি বিউটিভা, ইয়াম্মি, হার্বায়ুর ও চায়না বাজার — সব বিশ্বস্ত পণ্য এক ছাদের নিচে।'
                : 'Crafted in Dhaka since 2017. Combining heirloom hand-embroidered apparel with Beautiva skincare, Yummy pure pantry, Herbayur botanicals, and China Bazaar home essentials.'}
            </p>
            <div className="space-y-2 text-xs text-[#BEB3A7] pt-1">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E8C58E] shrink-0 mt-0.5" />
                <span>{isBn ? STORE_INFO.showroom.bn : STORE_INFO.showroom.en}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#E8C58E] shrink-0" />
                <span>{isBn ? STORE_INFO.showroom.hoursBn : STORE_INFO.showroom.hoursEn}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E8C58E] shrink-0" />
                <span>{STORE_INFO.hotline}</span>
              </p>
            </div>
          </div>

          {/* Shop Worlds */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C58E] mb-4">
              {isBn ? 'বিভাগসমূহ' : 'Shop Our Worlds'}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {DEPARTMENTS.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'dept', dept: d.id, sub: 'all' })}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {isBn ? d.nameBn : d.nameEn}{' '}
                    <span className="text-[#8E8178] text-xs">· {d.subBrand}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'offers' })}
                  className="text-[#E8C58E] font-medium hover:text-white transition-colors cursor-pointer"
                >
                  {isBn ? 'চলমান অফার ও কম্বো' : 'Offers & Curated Combos'}
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C58E] mb-4">
              {isBn ? 'কাস্টমার কেয়ার' : 'Customer Care'}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenTrack}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {isBn ? 'সাইজ গাইড' : 'Size Guide'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenShowroom}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {isBn ? 'ধানমন্ডি শোরুম' : 'Dhanmondi Showroom'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'dept', dept: 'beauty', sub: 'routine' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {isBn ? 'স্কিন রুটিন বিল্ডার' : 'Skincare Routine Builder'}
                </button>
              </li>
              {!isInstalled && onInstallApp && (
                <li>
                  <button
                    type="button"
                    onClick={onInstallApp}
                    className="inline-flex items-center gap-1.5 text-[#E8C58E] font-semibold hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isBn ? 'ড্রেস আপ অ্যাপ ইনস্টল' : 'Install Dress Up App'}</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Consistent 5-Brand Ecosystem */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C58E] mb-4">
              {isBn ? 'ড্রেস আপ গ্রুপ ব্র্যান্ডসমূহ' : 'House of Dress Up Brands'}
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { name: 'Dress Up', dept: 'women', desc: 'Fashion & Craft' },
                { name: 'Beautiva', dept: 'beauty', desc: 'Global Skincare' },
                { name: 'Yummy', dept: 'food', desc: 'Pure Pantry' },
                { name: 'Herbayur', dept: 'natural', desc: 'Bangla Botanicals' },
                { name: 'China Bazaar', dept: 'home', desc: 'Smart Living' },
              ].map((b) => (
                <button
                  key={b.name}
                  type="button"
                  onClick={() => navigate({ view: 'dept', dept: b.dept, sub: 'all' })}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-white">{b.name}</p>
                  <p className="text-[10px] text-[#BEB3A7]">{b.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E8178]">
          <p>
            Dress Up Group © 2026 ·{' '}
            {isBn ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh · Handcrafted Editorial Storefront'}
          </p>
          <div className="flex items-center flex-wrap justify-center gap-2">
            <span className="px-2 py-1 rounded-md bg-white/10 text-[#E8DFD2] text-[10px] font-semibold">
              COD
            </span>
            <span className="h-6 px-2 rounded-md bg-white/95 keep-light-frame flex items-center">
              <img src="/logos/bkash-bn.svg" alt="bKash" className="h-4 w-auto object-contain" />
            </span>
            <span className="h-6 px-2 rounded-md bg-white/95 keep-light-frame flex items-center">
              <img src="/logos/nagad.svg" alt="Nagad" className="h-3.5 w-auto object-contain" />
            </span>
            <span className="h-6 px-2 rounded-md bg-white/95 keep-light-frame flex items-center">
              <img src="/logos/visa.svg" alt="Visa" className="h-2.5 w-auto object-contain" />
            </span>
            <span className="h-6 px-2 rounded-md bg-white/95 keep-light-frame flex items-center">
              <img src="/logos/mastercard.svg" alt="Mastercard" className="h-4 w-auto object-contain" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
