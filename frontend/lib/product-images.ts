const categoryImages: Record<string, string> = {
  laptops: '/product-images/laptops.jpg',
  mobiles: '/product-images/mobiles.jpg',
  audio: '/product-images/audio.jpg',
  footwear: '/product-images/footwear.jpg',
  home: '/product-images/home.jpg',
  electronics: '/product-images/electronics.jpg',
};

export function getProductImage(category: string): string {
  return categoryImages[category.toLowerCase()] ?? categoryImages.electronics;
}
