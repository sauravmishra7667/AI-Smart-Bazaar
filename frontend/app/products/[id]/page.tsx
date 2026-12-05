'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useParams} from 'next/navigation';
import {addCartItem} from '../../../lib/cart';
import {getProductImage} from '../../../lib/product-images';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:8000';
type ProductData = {
  id: number;
  name: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
  description: string;
  seller: string;
};

export default function Product(){
  const {id}=useParams<{id:string}>();
  const [product,setProduct]=useState<ProductData | null>(null);
  const [cartMessage,setCartMessage]=useState('');
  const [cartError,setCartError]=useState('');

  useEffect(()=>{
    fetch(`${API}/api/products/${id}`).then(r=>r.json()).then(setProduct);
  },[id]);

  function handleAddToCart(){
    if(!product)return;

    try{
      const result=addCartItem({
        id:product.id,
        name:product.name,
        category:product.category,
        brand:product.brand,
        price:product.price,
        stock:product.stock,
      });
      setCartError('');
      setCartMessage(result.added
        ? `${product.name} added to your cart.`
        : `You have reached the available stock for ${product.name}.`);
    }catch(error){
      setCartMessage('');
      setCartError(error instanceof Error ? error.message : 'Unable to add this product to your cart.');
    }
  }

  if(!product)return <main className="container" style={{padding:60}}>Loading product...</main>;
  return <main className="container" style={{padding:'55px 24px'}}>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:40}}>
      <div className="card" style={{height:480,position:'relative',overflow:'hidden',background:'#eef2f2'}}>
        <Image src={getProductImage(product.category,product.id)} alt={`${product.category} product`} fill sizes="(max-width: 768px) 100vw, 50vw" style={{objectFit:'cover'}} priority />
      </div>
      <div>
        <p className="muted">{product.category} · {product.brand}</p>
        <h1>{product.name}</h1>
        <p style={{fontSize:18}}>{product.description}</p>
        <div style={{fontSize:28,fontWeight:900}}>₹{product.price.toLocaleString()}</div>
        <p>★ {product.rating} · {product.stock} in stock · Sold by {product.seller}</p>
        <button className="btn btn-primary" style={{marginTop:15}} onClick={handleAddToCart} disabled={product.stock < 1}>
          {product.stock < 1 ? 'Out of stock' : 'Add to cart'}
        </button>
        {cartMessage && <p role="status" style={{marginTop:12}}>{cartMessage} <Link href="/cart" style={{textDecoration:'underline'}}>View cart</Link></p>}
        {cartError && <p role="alert" style={{marginTop:12,color:'#b42318'}}>{cartError}</p>}
        <div className="card" style={{padding:20,marginTop:25}}>
          <b>AI product summary</b>
          <p className="muted">A smart recommendation layer can summarize verified reviews and specifications here using the AI service.</p>
        </div>
      </div>
    </div>
  </main>;
}
