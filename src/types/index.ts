export interface Chapter {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  bookType: string;
  description: string;
  chapters: Chapter[];
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookType {
  id: string;
  name: string;
  icon: string;
  description: string;
}
