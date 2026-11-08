


export type CustomisationField = {
  id?: string;
  name: string;
  type:
    | "text"
    | "textarea"
    | "select"
    | "radio"
    | "checkbox"
    | "date"
    | "file";
  required: boolean;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  accept?: string;
};


export interface Product {
  name: string;
  slug: string;
  description: string;
  price: string;
  category: string;
  image: string;
  label: string;
  inStock: boolean;
  features: string[];
  customisation: CustomisationField[];
}


export const categories = [
    {
      name: "Customised Gifts",
      description: "Made personal, made special",
      image:
        "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=700",
    },
    {
      name: "Calligraphy",
      description: "Art that speaks",
      image:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700",
    },
    {
      name: "Resin Art",
      description: "Beautifully handcrafted",
      image:
        "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700",
    },
    {
      name: "Quran Sets",
      description: "Gifts with a deeper meaning",
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=700",
    },
  ];
  
  export const products: Product[] = [
    {
      name: "Personalised Gift Hamper",
      slug: "personalised-gift-hamper",
      description:
        "A thoughtfully curated gift hamper, personalised to make your special moments unforgettable. Perfect for birthdays, anniversaries and celebrations.",
  
      price: "₹1,299",
      category: "CUSTOMISED GIFTS",
  
      image:
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=700",
  
      label: "Bestseller",
      inStock: true,
  
      features: [
        "Personalised gift arrangement",
        "Custom message card",
        "Beautiful gift packaging",
        "Made with care",
      ],
  
      customisation: [
        {
          name: "Recipient's Name",
          type: "text",
          required: true,
          placeholder: "Enter recipient's name",
        },
        {
          name: "Personalised Message",
          type: "textarea",
          required: false,
          placeholder: "Write your special message",
        },
        {
          name: "Preferred Colour",
          type: "select",
          required: false,
          options: ["Pink", "Blue", "White", "Pastel", "No Preference"],
        },
      ],
    },
  
    {
      name: "Handcrafted Resin Tray",
      slug: "handcrafted-resin-tray",
      description:
        "An elegant handcrafted resin tray designed to add a touch of beauty to your space. Each piece is carefully created and can be personalised.",
  
      price: "₹899",
      category: "RESIN ART",
  
      image:
        "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700",
  
      label: "Handcrafted",
      inStock: true,
  
      features: [
        "Handcrafted resin artwork",
        "Decorative and functional",
        "Unique artistic finish",
        "Carefully packaged",
      ],
  
      customisation: [
        {
          name: "Preferred Colour",
          type: "select",
          required: true,
          options: ["White", "Pink", "Blue", "Gold", "Custom"],
        },
        {
          name: "Personalisation Details",
          type: "text",
          required: false,
          placeholder: "Enter name or design preference",
        },
      ],
    },
  
    {
      name: "Artistic Calligraphy Frame",
      slug: "artistic-calligraphy-frame",
      description:
        "A beautiful calligraphy artwork designed to bring elegance and meaning to your home. A thoughtful choice for gifting and personal spaces.",
  
      price: "₹1,199",
      category: "CALLIGRAPHY",
  
      image:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700",
  
      label: "Popular",
      inStock: true,
  
      features: [
        "Artistic calligraphy design",
        "Elegant frame presentation",
        "Suitable for gifting",
        "Made with attention to detail",
      ],
  
      customisation: [
        {
          name: "Frame Size",
          type: "select",
          required: true,
          options: ["Small", "Medium", "Large"],
        },
        {
          name: "Calligraphy Text",
          type: "text",
          required: false,
          placeholder: "Enter preferred text",
        },
      ],
    },
  
    {
      name: "Premium Quran Gift Set",
      slug: "premium-quran-gift-set",
      description:
        "A thoughtfully presented Quran gift set, created to make meaningful occasions even more special. An elegant gifting option for loved ones.",
  
      price: "₹1,499",
      category: "QURAN SETS",
  
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=700",
  
      label: "Special",
      inStock: true,
  
      features: [
        "Premium gift presentation",
        "Thoughtfully curated set",
        "Suitable for special occasions",
        "Carefully packaged",
      ],
  
      customisation: [
        {
          name: "Gift Message",
          type: "textarea",
          required: false,
          placeholder: "Write a gift message",
        },
        {
          name: "Gift Wrapping",
          type: "select",
          required: false,
          options: ["Standard", "Premium"],
        },
      ],
    },
  ];
  
  export const gallery = [
    "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500",
    "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500",
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500",
    "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500",
  ];
  
  export const shopCollections = [
    {
      name: "Resin Art & Sets",
      slug: "resin-art",
      description: "Handcrafted pieces, made to be treasured.",
      image:
        "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=900",
    },
    {
      name: "Quran & Islamic Gifts",
      slug: "quran-islamic-gifts",
      description: "Meaningful gifts for the heart and soul.",
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=900",
    },
    {
      name: "Paintings & Calligraphy",
      slug: "paintings-calligraphy",
      description: "Art that tells a beautiful story.",
      image:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900",
    },
    {
      name: "Customised Gifts",
      slug: "customised-gifts",
      description: "Personalised creations, just for you.",
      image:
        "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=900",
    },
    {
      name: "Handmade & Home Décor",
      slug: "handmade-home-decor",
      description: "Little details that make a house a home.",
      image:
        "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900",
    },
    {
      name: "Occasion Gifts",
      slug: "occasion-gifts",
      description: "Celebrate every moment with something special.",
      image:
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900",
    },
  ];
  