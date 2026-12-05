'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {getCartItems,removeCartItem,setCartItemQuantity,type CartItem} from '../../lib/cart';
import {getProductImage} from '../../lib/product-images';

export default function Cart(){
  const [items,setItems]=useState<CartItem[]>([]);
  const [error,setError]=useState('');

  useEffect(()=>{
    try{
      setItems(getCartItems());
    }catch(loadError){
      setError(loadError instanceof Error ? loadError.message : 'Unable to load your cart.');
    }
  },[]);

  function updateQuantity(productId:number,quantity:number){
    try{
      setItems(setCartItemQuantity(productId,quantity));
      setError('');
    }catch(updateError){
      setError(updateError instanceof Error ? updateError.message : 'Unable to update your cart.');
    }
  }

  function deleteItem(productId:number){
    try{
      setItems(removeCartItem(productId));
      setError('');
    }catch(removeError){
      setError(removeError instanceof Error ? removeError.message : 'Unable to remove this product.');
    }
  }

  const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);

  return <main className="container" style={{padding:'55px 24px'}}>
    <p className="muted">SHOPPING CART</p>
    <h1>Your cart</h1>
    {error && <p role="alert" style={{color:'#b42318',marginTop:16}}>{error}</p>}
    {items.length===0
      ? <div className="card" style={{padding:28,marginTop:20}}>
          <p>Your cart is empty. Browse the marketplace to find something you like.</p>
          <Link className="btn btn-primary" href="/products" style={{marginTop:12}}>Continue shopping</Link>
        </div>
      : <div style={{display:'grid',gridTemplateColumns:'minmax(0,2fr) minmax(240px,1fr)',gap:24,marginTop:24}}>
          <div style={{display:'grid',gap:16}}>
            {items.map(item=><article className="card" key={item.id} style={{display:'flex',gap:18,padding:18,alignItems:'center'}}>
              <div style={{width:120,height:100,position:'relative',flexShrink:0,overflow:'hidden',borderRadius:10,background:'#eef2f2'}}>
                <Image src={getProductImage(item.category,item.id)} alt={`${item.category} product`} fill sizes="120px" style={{objectFit:'cover'}} />
              </div>
              <div style={{flex:1}}>
                <p className="muted" style={{fontSize:12,margin:'0 0 6px'}}>{item.category} · {item.brand}</p>
                <h2 style={{fontSize:18,margin:'0 0 8px'}}>{item.name}</h2>
                <b>₹{item.price.toLocaleString()}</b>
                <div style={{display:'flex',alignItems:'center',gap:8,marginTop:12}}>
                  <button className="btn" aria-label={`Decrease ${item.name} quantity`} onClick={()=>updateQuantity(item.id,item.quantity-1)} disabled={item.quantity<=1}>−</button>
                  <span aria-live="polite">{item.quantity}</span>
                  <button className="btn" aria-label={`Increase ${item.name} quantity`} onClick={()=>updateQuantity(item.id,item.quantity+1)} disabled={item.quantity>=item.stock}>+</button>
                  <button className="btn" style={{marginLeft:8}} onClick={()=>deleteItem(item.id)}>Remove</button>
                </div>
              </div>
              <b>₹{(item.price*item.quantity).toLocaleString()}</b>
            </article>)}
          </div>
          <aside className="card" style={{padding:24,height:'fit-content'}}>
            <h2 style={{fontSize:20,marginTop:0}}>Order summary</h2>
            <div style={{display:'flex',justifyContent:'space-between',margin:'20px 0'}}>
              <span>Subtotal</span><b>₹{subtotal.toLocaleString()}</b>
            </div>
            <p className="muted" style={{fontSize:13}}>Shipping and taxes are calculated at checkout.</p>
            <Link href="/checkout" className="btn btn-primary" style={{width:'100%',marginTop:12}}>Continue to checkout</Link>
            <Link href="/products" style={{display:'block',textAlign:'center',marginTop:16,textDecoration:'underline'}}>Continue shopping</Link>
          </aside>
        </div>}
  </main>;
}
