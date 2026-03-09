export interface Author {
  name?: string;
  picture?: string;
  accountAddress?: string;
}

export interface Post {
  _id: string;
  title?: string;
  coverImage?: string;
  date?: string;
  excerpt?: string;
  author?: Author;
  slug?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  content?: any;
  arweaveTransactionId?: string;
  bgColor?: ColorType;
  textColor?: ColorType;
  highlightedQuote?: string;
  tags?: string[];
  _updatedAt?: string;
}

export interface ColorType {
  _type: string;
  hex: string;
  alpha: number;
  hsl: {
    _type: string;
    h: number;
    s: number;
    l: number;
    a: number;
  };
  hsv: {
    _type: string;
    h: number;
    s: number;
    v: number;
    a: number;
  };
  rgb: {
    _type: string;
    r: number;
    g: number;
    b: number;
    a: number;
  };
}
