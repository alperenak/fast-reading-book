export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { id: 'cat-egitim', name: 'Eğitim', slug: 'egitim', icon: 'school' },
  { id: 'cat-kisisel-gelisim', name: 'Kişisel Gelişim', slug: 'kisisel-gelisim', icon: 'trending-up' },
  { id: 'cat-edebiyat', name: 'Edebiyat', slug: 'edebiyat', icon: 'book' },
  { id: 'cat-bilim', name: 'Bilim', slug: 'bilim', icon: 'flask' },
  { id: 'cat-tarih', name: 'Tarih', slug: 'tarih', icon: 'time' },
  { id: 'cat-felsefe', name: 'Felsefe', slug: 'felsefe', icon: 'bulb' },
  { id: 'cat-teknoloji', name: 'Teknoloji', slug: 'teknoloji', icon: 'hardware-chip' },
  { id: 'cat-saglik', name: 'Sağlık', slug: 'saglik', icon: 'heart' },
];
