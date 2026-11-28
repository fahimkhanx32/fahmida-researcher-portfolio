import { useState } from 'react'
import { LuPawPrint, LuPill, LuSyringe } from 'react-icons/lu'
import ProductCategories from '../ProductCategories/ProductCategories'
import ProductSection from '../ProductSection/ProductSection'
import { CATEGORIES, MEDICINES, PRODUCTS, VACCINES } from '../../config/shop'

// The whole shop area of the home page: categories, products, medicines and vaccines.
// Picking a category card filters "Our Products". Text for each section is set here.
const CONFIG = {
  products: { title: 'Our Products', subtitle: 'Premium pet care products for a healthier, happier life.', viewAllLabel: 'View All Products', initialCount: 8 },
  medicines: { title: 'Pet Medicines', subtitle: 'Trusted treatments, recommended by our vets.', viewAllLabel: 'View All Medicines', initialCount: 4 },
  vaccines: { title: 'Vaccines', subtitle: 'Core and lifestyle vaccines to keep your pet protected.', viewAllLabel: 'View All Vaccines', initialCount: 4 },
}

export default function PetShop() {
  const [category, setCategory] = useState(null)
  const active = CATEGORIES.find((c) => c.id === category)
  const products = category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS

  return (
    <>
      <ProductCategories activeCategory={category} onSelectCategory={setCategory} />
      <ProductSection
        id="products"
        icon={LuPawPrint}
        introClass="intro-wiggle"
        {...CONFIG.products}
        items={products}
        filter={active ? { label: active.title, onClear: () => setCategory(null) } : null}
        tinted
      />
      <ProductSection id="medicines" icon={LuPill} introClass="intro-tilt" {...CONFIG.medicines} items={MEDICINES} />
      <ProductSection id="vaccines" icon={LuSyringe} introClass="intro-inject" {...CONFIG.vaccines} items={VACCINES} tinted />
    </>
  )
}
