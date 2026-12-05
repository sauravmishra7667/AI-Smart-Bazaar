const categoryImages: Record<string, string> = {
  laptops: '/product-images/laptops.jpg',
  mobiles: '/product-images/mobiles.jpg',
  audio: '/product-images/audio.jpg',
  footwear: '/product-images/footwear.jpg',
  home: '/product-images/home.jpg',
  electronics: '/product-images/electronics.jpg',
};

export function getProductImage(category: string, productId?: number): string {
  if (productId && productId >= 1 && productId <= 42) {
    return `/product-images/products/${productId}.jpg`;
  }
  return categoryImages[category.toLowerCase()] ?? categoryImages.electronics;
}
