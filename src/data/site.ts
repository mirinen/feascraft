import newsletter from "./newsletter.json";

export const profiles = {
  TikTok: "https://www.tiktok.com/@feastcraftwithmiri",
  Instagram: "https://www.instagram.com/feastcraftwithmiri/",
  YouTube: "https://www.youtube.com/@feastcraftwithmiri",
  Pinterest: "https://www.pinterest.com/feastcraftwithmiri/",
};

export const contactEmail = "hello@feastcraftwithmiri.com";
export const storefront = {
  cookbooks: "https://www.amazon.com/shop/feastcraftwithmiri/list/ET33GH98OWE4?ref_=aipsflist&tag=hannekaulimo-20&originMarketplaceId=ATVPDKIKX0DER",
  url: "https://www.amazon.com/shop/feastcraftwithmiri?creatorsDisableRedirect=true&ccs_id=16fdd082-8fe6-4826-8d52-733c35f153f8",
  disclosure: "As an Amazon Associate I earn from qualifying purchases.",
};

export const home = {
  title: "Fantasy recipes",
  accent: "& tavern drinks",
  inspiration: "inspired by games, films and legends.",
  collage: "/images/feastcraft-collage.webp",
  collageAlt: "Green deviled eggs, braided wreath bread, cheesy toast and mugs of Orc-draught from Miri’s kitchen.",
  destinations: [
    { label: "Browse all recipes & cooking logs", href: "/cooking-log/", icon: "dishes" },
    { label: "Cookbooks from my videos", href: storefront.cookbooks, icon: "book", affiliate: true },
    { label: "Shop my kitchen & tavern", href: storefront.url, icon: "bag", affiliate: true },
  ],
  latestTitle: "Latest from the kitchen",
  about: "I’m a lifelong nerd from Finland. Feastcraft started when I decided to cook through the World of Warcraft cookbook, and then my cookbook collection got slightly out of hand. Now I make food from games, books and films, plus my own recipes whenever the fictional version isn’t quite enough.",
  newsletterTitle: "Get new recipes by email",
  signupUrl: newsletter.signupUrl,
  collaboration: "Interested in bringing your brand into the world of fantasy cooking? I’m available for sponsored content, original recipe development, product integrations and food photography.",
  mediaKitUrl: "",
};

interface ShopCollection {
  name: string;
  description: string;
  items: {
    title: string;
    author?: string;
    world?: string;
    image?: string;
    links: { label: string; url: string; affiliate: boolean }[];
  }[];
}

// Retained for future shopping collections. The homepage links directly to Amazon.
export const collections: ShopCollection[] = [
  {
    name: "Miri’s bookshelf",
    description: "These are the cookbooks I use for the recipes you see on Feastcraft.",
    items: [
      {
        title: "World of Warcraft: The Official Cookbook",
        author: "Chelsea Monroe-Cassel",
        world: "Azeroth",
        // Cover from Simon & Schuster: https://d28hgpri8am2if.cloudfront.net/book_images/onix/cvr9781608878048/world-of-warcraft-the-official-cookbook-9781608878048_lg.jpg
        image: "/images/books/9781608878048.jpg",
        links: [{
          label: "View on Amazon",
          url: "https://www.amazon.com/dp/160887804X?linkCode=ssc&tag=hannekaulimo-20&creativeASIN=160887804X&asc_item-id=amzn1.ideas.ET33GH98OWE4&ref_=aip_sf_list_spv_ofs_d_asin&th=1",
          affiliate: true,
        }],
      },
      {
        title: "Recipes from the World of Tolkien",
        author: "Robert Tuesley Anderson",
        world: "Middle-earth",
        // Cover from Simon & Schuster: https://d28hgpri8am2if.cloudfront.net/book_images/onix/cvr9781645174424/recipes-from-the-world-of-tolkien-9781645174424_lg.jpg
        image: "/images/books/9781645174424.jpg",
        links: [{
          label: "View on Amazon",
          url: "https://www.amazon.com/dp/1645174425?linkCode=ssc&tag=hannekaulimo-20&creativeASIN=1645174425&asc_item-id=amzn1.ideas.ET33GH98OWE4&ref_=aip_sf_list_spv_ofs_d_asin&th=1",
          affiliate: true,
        }],
      },
    ],
  },
  { name: "The Fantasy Kitchen", description: "Kitchen equipment and utensils", items: [] },
  { name: "The Tavern", description: "Tankards, goblets and drinkware", items: [] },
  { name: "The Feast Table", description: "Rustic tableware, serving dishes and decorative props", items: [] },
];
