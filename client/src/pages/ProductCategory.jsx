import React from 'react'
import { useAppContext } from '../context/AppContext'
import { useParams } from 'react-router-dom';
import { categories } from '../assets/assets';
import ProductCard from '../components/ProductCard';

export default function ProductCategory() {
    const {products} = useAppContext();
    const {category} = useParams();

    const searchCategory = categories.find((item) => item.path.toLowerCase() === category);
    //searchCategory is not about filtering products — it’s about finding the category definition from your categories array so you can display the correct heading, image, or background for that category page.
    //ok means if we go for certain category that doesnt exist then what are we showing so for that we need to verify that did we create the category of that thing or not so we can display otherwise user can create or search any category right and we catefory not exist then we have empty page right

    const filteredProducts = products.filter((product) => product.category.toLowerCase() === category);
  return (
    <div className='mt-16'>
        {searchCategory && (
            <div className='flex flex-col items-end w-max'>
                <p className='text-2xl font-medium'> {searchCategory.text.toUpperCase()}</p> 
                {/* it just show text like organic veggie etc */}
                <div className='w-16 h-0.5 bg-primary rounded-full'></div>
            </div>
        )}

        {filteredProducts.length > 0 ? (
            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 mt-6'>
                {filteredProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))}
            </div>
        ) : (
            <div className='flex items-center justify-center h-[60vh]'>
                <p className='text-2xl font-medium text-primary'>No products found in this category.</p>
            </div>
        )}
    </div>
  )
}
